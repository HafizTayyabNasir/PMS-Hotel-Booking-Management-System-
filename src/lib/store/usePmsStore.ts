"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  BookingFormValues,
  ChannelEvent,
  Folio,
  Guest,
  PaymentMethod,
  Property,
  RateOverride,
  Reservation,
  Room,
  RoomCondition,
  TaxSettings,
  User,
  UserRole,
} from "../types";
import {
  createSeedState,
  DEMO_START_DATE,
  type PmsDataState,
} from "./seed";
import { STORAGE_KEY } from "../repo/localStorageRepo";
import {
  canCancelOrNoShowReservation,
  canCheckInReservation,
  validateBookingRequest,
} from "../domain/booking";
import {
  canCheckOutReservation,
  createFolioForReservation,
  createPaymentRecord,
  generateNextInvoiceNumber,
  validatePaymentAmount,
} from "../domain/folio";
import { simulateAgodaBooking } from "../domain/channel";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
}

export interface PmsStore extends PmsDataState {
  // UI & Session State
  currentUser: User | null;
  selectedPropertyId: string; // 'prop-khi' | 'prop-isb' | 'ALL'
  selectedStartDate: string; // YYYY-MM-DD
  searchQuery: string;
  isNewBookingOpen: boolean;
  bookingPrefill: Partial<BookingFormValues> | null;

  // Auth Actions
  loginAsRole: (role: UserRole) => User;
  loginWithEmail: (email: string) => User;
  logout: () => void;

  // Topbar / Global UI Actions
  setSelectedPropertyId: (propertyId: string) => void;
  setSelectedStartDate: (dateStr: string) => void;
  setSearchQuery: (q: string) => void;
  openNewBookingDrawer: (prefill?: Partial<BookingFormValues>) => void;
  closeNewBookingDrawer: () => void;
  resetDemo: () => void;

  // Booking & Reservation Actions
  createBooking: (values: BookingFormValues) => ActionResult<Reservation>;
  modifyReservation: (
    reservationId: string,
    updates: {
      roomId: string;
      checkIn: string;
      checkOut: string;
      nightlyRate: number;
      notes?: string;
    }
  ) => ActionResult<Reservation>;
  checkInReservation: (reservationId: string) => ActionResult<Reservation>;
  cancelReservation: (reservationId: string) => ActionResult<Reservation>;
  markNoShowReservation: (reservationId: string) => ActionResult<Reservation>;

  // Billing & Payment Actions
  recordPayment: (
    folioId: string,
    amount: number,
    method: PaymentMethod
  ) => ActionResult<Folio>;
  addFolioCharge: (
    folioId: string,
    description: string,
    amount: number,
    category?: "Service" | "Other"
  ) => ActionResult<Folio>;
  checkOutReservation: (reservationId: string) => ActionResult<Folio>;

  // Housekeeping & Room Actions
  updateRoomCondition: (
    roomId: string,
    condition: RoomCondition,
    maintenanceNote?: string
  ) => ActionResult<Room>;

  // Guest Actions
  upsertGuest: (guest: Omit<Guest, "id"> & { id?: string }) => ActionResult<Guest>;

  // Rates Actions
  addRateOverride: (
    override: Omit<RateOverride, "id">
  ) => ActionResult<RateOverride>;
  deleteRateOverride: (id: string) => void;

  // Channel Manager Actions
  triggerSimulatedAgodaBooking: () => ActionResult;
  addChannelEvent: (event: Omit<ChannelEvent, "id" | "at">) => void;

  // Settings Actions
  updateTaxSettings: (settings: TaxSettings) => ActionResult<TaxSettings>;
  updateProperty: (property: Property) => ActionResult<Property>;
  addUser: (user: Omit<User, "id">) => ActionResult<User>;
  updateUserRole: (userId: string, role: UserRole) => ActionResult<User>;
}

const initialSeed = createSeedState();

export const usePmsStore = create<PmsStore>()(
  persist(
    (set, get) => ({
      ...initialSeed,
      currentUser: null,
      selectedPropertyId: "prop-khi",
      selectedStartDate: DEMO_START_DATE,
      searchQuery: "",
      isNewBookingOpen: false,
      bookingPrefill: null,

      loginAsRole: (role) => {
        const users = get().users;
        const found =
          users.find((u) => u.role === role) ?? users[0];
        set({ currentUser: found });
        return found;
      },

      loginWithEmail: (email) => {
        const users = get().users;
        const normalized = email.trim().toLowerCase();
        const found =
          users.find((u) => u.email.toLowerCase() === normalized) ??
          users.find((u) => u.role === "Owner") ??
          users[0];
        set({ currentUser: found });
        return found;
      },

      logout: () => {
        set({ currentUser: null, isNewBookingOpen: false, bookingPrefill: null });
      },

      setSelectedPropertyId: (propertyId) => {
        // Rule 12: Keep selected date range; close any open booking form on switch
        set({
          selectedPropertyId: propertyId,
          isNewBookingOpen: false,
          bookingPrefill: null,
        });
      },

      setSelectedStartDate: (dateStr) => set({ selectedStartDate: dateStr }),
      setSearchQuery: (q) => set({ searchQuery: q }),

      openNewBookingDrawer: (prefill) =>
        set({ isNewBookingOpen: true, bookingPrefill: prefill ?? null }),

      closeNewBookingDrawer: () =>
        set({ isNewBookingOpen: false, bookingPrefill: null }),

      resetDemo: () => {
        const fresh = createSeedState();
        const currentUser = get().currentUser;
        set({
          ...fresh,
          currentUser,
          selectedPropertyId: "prop-khi",
          selectedStartDate: DEMO_START_DATE,
          searchQuery: "",
          isNewBookingOpen: false,
          bookingPrefill: null,
        });
      },

      createBooking: (values) => {
        const state = get();
        const room = state.rooms.find((r) => r.id === values.roomId);
        const validation = validateBookingRequest({
          guestName: values.guestName,
          room,
          reservations: state.reservations,
          overrides: state.rateOverrides,
          checkIn: values.checkIn,
          checkOut: values.checkOut,
        });

        if (!validation.valid || !room) {
          return {
            ok: false,
            message: validation.reason ?? "Booking validation failed.",
          };
        }

        const property = state.properties.find(
          (p) => p.id === values.propertyId
        );
        if (!property) {
          return { ok: false, message: "Selected property not found." };
        }

        // Reuse guest if exact name + phone matches, otherwise create new
        let guest = state.guests.find(
          (g) =>
            g.name.toLowerCase() === values.guestName.trim().toLowerCase() &&
            g.phone.trim() === values.guestPhone.trim()
        );
        const nextGuests = [...state.guests];
        if (!guest) {
          guest = {
            id: `gst-${Date.now()}`,
            name: values.guestName.trim(),
            phone: values.guestPhone.trim(),
            email: values.guestEmail?.trim() || undefined,
            vip: false,
            notes: "",
          };
          nextGuests.push(guest);
        }

        const propCount = state.reservations.filter(
          (r) => r.propertyId === property.id
        ).length;
        const ref = `${property.code}-${String(propCount + 1).padStart(4, "0")}`;
        const resId = `res-${Date.now()}`;
        const nowIso = new Date().toISOString();

        const reservation: Reservation = {
          id: resId,
          ref,
          propertyId: property.id,
          roomId: room.id,
          guestId: guest.id,
          checkIn: values.checkIn,
          checkOut: values.checkOut,
          nightlyRate: Number(values.nightlyRate),
          source: values.source,
          status: "Confirmed",
          notes: values.notes?.trim() ?? "",
          createdAt: nowIso,
        };

        const folio = createFolioForReservation(
          reservation,
          state.taxSettings,
          `fol-${resId}`
        );

        set({
          guests: nextGuests,
          reservations: [reservation, ...state.reservations],
          folios: [folio, ...state.folios],
          isNewBookingOpen: false,
          bookingPrefill: null,
        });

        return {
          ok: true,
          message: `Booking ${ref} confirmed for ${guest.name}.`,
          data: reservation,
        };
      },

      modifyReservation: (reservationId, updates) => {
        const state = get();
        const existing = state.reservations.find((r) => r.id === reservationId);
        if (!existing) {
          return { ok: false, message: "Reservation not found." };
        }
        if (
          existing.status === "CheckedOut" ||
          existing.status === "Cancelled" ||
          existing.status === "NoShow"
        ) {
          return {
            ok: false,
            message: `Cannot modify a ${existing.status} reservation.`,
          };
        }

        const room = state.rooms.find((r) => r.id === updates.roomId);
        const guest = state.guests.find((g) => g.id === existing.guestId);
        const validation = validateBookingRequest({
          guestName: guest?.name ?? "Guest",
          room,
          reservations: state.reservations,
          overrides: state.rateOverrides,
          checkIn: updates.checkIn,
          checkOut: updates.checkOut,
          excludeReservationId: reservationId,
        });

        if (!validation.valid || !room) {
          return {
            ok: false,
            message: validation.reason ?? "Modification validation failed.",
          };
        }

        const updatedRes: Reservation = {
          ...existing,
          roomId: room.id,
          propertyId: room.propertyId,
          checkIn: updates.checkIn,
          checkOut: updates.checkOut,
          nightlyRate: updates.nightlyRate,
          notes: updates.notes ?? existing.notes,
        };

        // Update room charge on folio if not yet issued
        const updatedFolios = state.folios.map((f) => {
          if (f.reservationId !== reservationId || f.invoiceNo) return f;
          const fresh = createFolioForReservation(
            updatedRes,
            f.taxSnapshot,
            f.id
          );
          const nonRoomCharges = f.charges.filter((c) => c.category !== "Room");
          return {
            ...f,
            charges: [...fresh.charges, ...nonRoomCharges],
          };
        });

        set({
          reservations: state.reservations.map((r) =>
            r.id === reservationId ? updatedRes : r
          ),
          folios: updatedFolios,
        });

        return {
          ok: true,
          message: `Reservation ${updatedRes.ref} updated.`,
          data: updatedRes,
        };
      },

      checkInReservation: (reservationId) => {
        const state = get();
        const res = state.reservations.find((r) => r.id === reservationId);
        if (!res) return { ok: false, message: "Reservation not found." };

        const check = canCheckInReservation(res);
        if (!check.allowed) {
          return { ok: false, message: check.reason ?? "Cannot check in." };
        }

        const room = state.rooms.find((r) => r.id === res.roomId);
        if (room?.condition === "OutOfOrder") {
          return {
            ok: false,
            message: `Room ${room.number} is Out of Order.`,
          };
        }

        const updatedRes: Reservation = { ...res, status: "CheckedIn" };
        set({
          reservations: state.reservations.map((r) =>
            r.id === reservationId ? updatedRes : r
          ),
          rooms: state.rooms.map((rm) =>
            rm.id === res.roomId ? { ...rm, condition: "Occupied" } : rm
          ),
        });

        return {
          ok: true,
          message: `${res.ref} checked in. Room ${room?.number ?? ""} is now Occupied.`,
          data: updatedRes,
        };
      },

      cancelReservation: (reservationId) => {
        const state = get();
        const res = state.reservations.find((r) => r.id === reservationId);
        if (!res) return { ok: false, message: "Reservation not found." };

        const check = canCancelOrNoShowReservation(res);
        if (!check.allowed) {
          return { ok: false, message: check.reason ?? "Cannot cancel." };
        }

        const updatedRes: Reservation = { ...res, status: "Cancelled" };
        set({
          reservations: state.reservations.map((r) =>
            r.id === reservationId ? updatedRes : r
          ),
        });

        return {
          ok: true,
          message: `Reservation ${res.ref} cancelled. Room dates freed.`,
          data: updatedRes,
        };
      },

      markNoShowReservation: (reservationId) => {
        const state = get();
        const res = state.reservations.find((r) => r.id === reservationId);
        if (!res) return { ok: false, message: "Reservation not found." };

        const check = canCancelOrNoShowReservation(res);
        if (!check.allowed) {
          return { ok: false, message: check.reason ?? "Cannot mark No-show." };
        }

        const updatedRes: Reservation = { ...res, status: "NoShow" };
        set({
          reservations: state.reservations.map((r) =>
            r.id === reservationId ? updatedRes : r
          ),
        });

        return {
          ok: true,
          message: `Reservation ${res.ref} marked as No-show. Room dates freed.`,
          data: updatedRes,
        };
      },

      recordPayment: (folioId, amount, method) => {
        const state = get();
        const folio = state.folios.find((f) => f.id === folioId);
        if (!folio) return { ok: false, message: "Folio not found." };

        const validation = validatePaymentAmount(amount);
        if (!validation.valid) {
          return { ok: false, message: validation.reason ?? "Invalid amount." };
        }

        const payment = createPaymentRecord({
          id: `pay-${Date.now()}`,
          folioId,
          amount,
          method,
          at: new Date().toISOString(),
        });

        const updatedFolio: Folio = {
          ...folio,
          payments: [...folio.payments, payment],
        };

        set({
          folios: state.folios.map((f) => (f.id === folioId ? updatedFolio : f)),
        });

        return {
          ok: true,
          message: `Recorded ${method} payment of PKR ${Math.round(amount).toLocaleString("en-US")}.`,
          data: updatedFolio,
        };
      },

      addFolioCharge: (folioId, description, amount, category = "Service") => {
        const state = get();
        const folio = state.folios.find((f) => f.id === folioId);
        if (!folio) return { ok: false, message: "Folio not found." };
        if (folio.invoiceNo) {
          return {
            ok: false,
            message: "Cannot add charges to an issued invoice.",
          };
        }
        if (!description.trim() || amount <= 0) {
          return {
            ok: false,
            message: "Description and positive amount are required.",
          };
        }

        const updatedFolio: Folio = {
          ...folio,
          charges: [
            ...folio.charges,
            {
              id: `chg-${Date.now()}`,
              description: description.trim(),
              amount: Math.round(amount),
              category,
              at: new Date().toISOString(),
            },
          ],
        };

        set({
          folios: state.folios.map((f) => (f.id === folioId ? updatedFolio : f)),
        });

        return {
          ok: true,
          message: `Added charge "${description.trim()}" (PKR ${Math.round(amount).toLocaleString("en-US")}).`,
          data: updatedFolio,
        };
      },

      checkOutReservation: (reservationId) => {
        const state = get();
        const res = state.reservations.find((r) => r.id === reservationId);
        const folio = state.folios.find(
          (f) => f.reservationId === reservationId
        );
        if (!res || !folio) {
          return { ok: false, message: "Reservation or folio not found." };
        }

        const check = canCheckOutReservation(res, folio);
        if (!check.allowed) {
          return { ok: false, message: check.reason ?? "Cannot check out." };
        }

        const property = state.properties.find((p) => p.id === res.propertyId);
        const invoiceNo =
          folio.invoiceNo ??
          generateNextInvoiceNumber(property?.code ?? "KHI", state.folios);
        const issuedAt = folio.issuedAt ?? new Date().toISOString();

        const updatedFolio: Folio = { ...folio, invoiceNo, issuedAt };
        const updatedRes: Reservation = { ...res, status: "CheckedOut" };

        set({
          reservations: state.reservations.map((r) =>
            r.id === reservationId ? updatedRes : r
          ),
          folios: state.folios.map((f) =>
            f.id === folio.id ? updatedFolio : f
          ),
          rooms: state.rooms.map((rm) =>
            rm.id === res.roomId ? { ...rm, condition: "Dirty" } : rm
          ),
        });

        return {
          ok: true,
          message: `Checked out ${res.ref}. Invoice ${invoiceNo} issued and room marked Dirty.`,
          data: updatedFolio,
        };
      },

      updateRoomCondition: (roomId, condition, maintenanceNote) => {
        const state = get();
        const room = state.rooms.find((r) => r.id === roomId);
        if (!room) return { ok: false, message: "Room not found." };

        const updatedRoom: Room = {
          ...room,
          condition,
          maintenanceNote:
            maintenanceNote !== undefined
              ? maintenanceNote
              : room.maintenanceNote,
        };

        set({
          rooms: state.rooms.map((r) => (r.id === roomId ? updatedRoom : r)),
        });

        return {
          ok: true,
          message: `Room ${room.number} marked as ${condition === "OutOfOrder" ? "Out of Order" : condition}.`,
          data: updatedRoom,
        };
      },

      upsertGuest: (guestInput) => {
        const state = get();
        if (!guestInput.name.trim()) {
          return { ok: false, message: "Guest name is required." };
        }
        if (guestInput.id) {
          const updated: Guest = { ...guestInput, id: guestInput.id };
          set({
            guests: state.guests.map((g) =>
              g.id === guestInput.id ? updated : g
            ),
          });
          return { ok: true, message: `Updated guest ${updated.name}.`, data: updated };
        }
        const created: Guest = { ...guestInput, id: `gst-${Date.now()}` };
        set({ guests: [created, ...state.guests] });
        return { ok: true, message: `Added guest ${created.name}.`, data: created };
      },

      addRateOverride: (overrideInput) => {
        const state = get();
        const created: RateOverride = {
          ...overrideInput,
          id: `ro-${Date.now()}`,
        };
        set({ rateOverrides: [created, ...state.rateOverrides] });
        return {
          ok: true,
          message: "Rate override saved for new bookings.",
          data: created,
        };
      },

      deleteRateOverride: (id) => {
        set((state) => ({
          rateOverrides: state.rateOverrides.filter((o) => o.id !== id),
        }));
      },

      triggerSimulatedAgodaBooking: () => {
        const state = get();
        const result = simulateAgodaBooking({
          properties: state.properties,
          roomTypes: state.roomTypes,
          rooms: state.rooms,
          reservations: state.reservations,
          guests: state.guests,
          taxSettings: state.taxSettings,
          nowIso: new Date().toISOString(),
        });

        if (result.outcome === "created" && result.reservation && result.folio && result.guest) {
          set({
            guests: [result.guest, ...state.guests],
            reservations: [result.reservation, ...state.reservations],
            folios: [result.folio, ...state.folios],
            channelEvents: [...result.events, ...state.channelEvents],
          });
          return { ok: true, message: result.message, data: result };
        }

        if (result.events.length > 0) {
          set({
            channelEvents: [...result.events, ...state.channelEvents],
          });
        }

        return {
          ok: result.outcome !== "no_room",
          message: result.message,
          data: result,
        };
      },

      addChannelEvent: (eventInput) => {
        const newEvent: ChannelEvent = {
          ...eventInput,
          id: `cev-${Date.now()}`,
          at: new Date().toISOString(),
        };
        set((state) => ({
          channelEvents: [newEvent, ...state.channelEvents],
        }));
      },

      updateTaxSettings: (settings) => {
        set({ taxSettings: { ...settings } });
        return {
          ok: true,
          message:
            "Tax settings updated. Existing folios and issued invoices remain unchanged.",
          data: settings,
        };
      },

      updateProperty: (property) => {
        set((state) => ({
          properties: state.properties.map((p) =>
            p.id === property.id ? property : p
          ),
        }));
        return {
          ok: true,
          message: `Updated ${property.name}.`,
          data: property,
        };
      },

      addUser: (userInput) => {
        const created: User = { ...userInput, id: `usr-${Date.now()}` };
        set((state) => ({ users: [...state.users, created] }));
        return { ok: true, message: `Added user ${created.name}.`, data: created };
      },

      updateUserRole: (userId, role) => {
        const state = get();
        const target = state.users.find((u) => u.id === userId);
        if (!target) return { ok: false, message: "User not found." };
        const updated = { ...target, role };
        set({
          users: state.users.map((u) => (u.id === userId ? updated : u)),
          currentUser:
            state.currentUser?.id === userId ? updated : state.currentUser,
        });
        return {
          ok: true,
          message: `Updated ${updated.name} role to ${role}.`,
          data: updated,
        };
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        properties: state.properties,
        roomTypes: state.roomTypes,
        rooms: state.rooms,
        guests: state.guests,
        reservations: state.reservations,
        folios: state.folios,
        rateOverrides: state.rateOverrides,
        taxSettings: state.taxSettings,
        channelEvents: state.channelEvents,
        users: state.users,
        currentUser: state.currentUser,
        selectedPropertyId: state.selectedPropertyId,
        selectedStartDate: state.selectedStartDate,
      }),
    }
  )
);
