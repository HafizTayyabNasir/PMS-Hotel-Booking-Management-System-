import type {
  ChannelEvent,
  Folio,
  Guest,
  Property,
  RateOverride,
  Reservation,
  Room,
  RoomType,
  TaxSettings,
  User,
} from "../types";
import { createFolioForReservation } from "../domain/folio";

export const DEMO_START_DATE = "2026-12-10";
export const DEMO_RANGE_DAYS = 7;

export interface PmsDataState {
  properties: Property[];
  roomTypes: RoomType[];
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  folios: Folio[];
  rateOverrides: RateOverride[];
  taxSettings: TaxSettings;
  channelEvents: ChannelEvent[];
  users: User[];
}

export function createSeedState(): PmsDataState {
  const properties: Property[] = [
    {
      id: "prop-khi",
      name: "Paramount Hotel Karachi",
      city: "Karachi",
      code: "KHI",
      address: "Plot 14, Clifton Block 4, Karachi",
      phone: "+92-21-3555-0100",
    },
    {
      id: "prop-isb",
      name: "Paramount Suites Islamabad",
      city: "Islamabad",
      code: "ISB",
      address: "Sector F-6/3, Margalla Road, Islamabad",
      phone: "+92-51-2555-0200",
    },
  ];

  const roomTypes: RoomType[] = [
    {
      id: "rt-khi-deluxe",
      propertyId: "prop-khi",
      name: "Deluxe",
      baseRate: 8000,
    },
    {
      id: "rt-isb-standard",
      propertyId: "prop-isb",
      name: "Standard",
      baseRate: 7000,
    },
    {
      id: "rt-khi-apt",
      propertyId: "prop-khi",
      name: "Studio Apartment",
      baseRate: 10500,
    },
    {
      id: "rt-khi-2bed",
      propertyId: "prop-khi",
      name: "Two Bed Flat",
      baseRate: 14500,
    },
    {
      id: "rt-isb-3bed",
      propertyId: "prop-isb",
      name: "Three Bed Flat",
      baseRate: 18500,
    },
    {
      id: "rt-isb-family",
      propertyId: "prop-isb",
      name: "Family Suite",
      baseRate: 16000,
    },
  ];

  const rooms: Room[] = [
    {
      id: "rm-khi-101",
      propertyId: "prop-khi",
      number: "101",
      roomTypeId: "rt-khi-deluxe",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-102",
      propertyId: "prop-khi",
      number: "102",
      roomTypeId: "rt-khi-deluxe",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-201",
      propertyId: "prop-isb",
      number: "201",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-202",
      propertyId: "prop-isb",
      number: "202",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-203",
      propertyId: "prop-isb",
      number: "203",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-a101",
      propertyId: "prop-khi",
      number: "A-101",
      roomTypeId: "rt-khi-apt",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-f201",
      propertyId: "prop-khi",
      number: "F-201",
      roomTypeId: "rt-khi-2bed",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-f301",
      propertyId: "prop-isb",
      number: "F-301",
      roomTypeId: "rt-isb-3bed",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-s401",
      propertyId: "prop-isb",
      number: "S-401",
      roomTypeId: "rt-isb-family",
      condition: "Available",
      maintenanceNote: "",
    },
  ];

  const guests: Guest[] = [
    {
      id: "gst-demo-a",
      name: "Demo Guest A",
      phone: "+92-300-0000101",
      email: "demo.guest.a@example.com",
      idDoc: "DEMO-ID-1001",
      vip: true,
      notes: "Prefers quiet room on lower floor.",
    },
    {
      id: "gst-demo-b",
      name: "Demo Guest B",
      phone: "+92-300-0000102",
      email: "demo.guest.b@example.com",
      idDoc: "DEMO-ID-1002",
      vip: false,
      notes: "Corporate demo traveler.",
    },
    {
      id: "gst-demo-c",
      name: "Demo Guest C",
      phone: "+92-300-0000103",
      email: "demo.guest.c@example.com",
      idDoc: "DEMO-ID-1003",
      vip: false,
      notes: "Frequent Islamabad visitor.",
    },
  ];

  const taxSettings: TaxSettings = {
    name: "Sample tax",
    rate: 10,
    inclusive: false,
    serviceChargeRate: 0,
    effectiveFrom: "2026-12-01",
  };

  const reservations: Reservation[] = [
    {
      id: "res-khi-0001",
      ref: "KHI-0001",
      propertyId: "prop-khi",
      roomId: "rm-khi-102",
      guestId: "gst-demo-a",
      checkIn: "2026-12-12",
      checkOut: "2026-12-13",
      nightlyRate: 8000,
      source: "Direct",
      status: "Confirmed",
      notes: "Seed demo booking in Karachi Room 102.",
      createdAt: "2026-12-08T10:00:00.000Z",
    },
  ];

  const folios: Folio[] = reservations.map((res) =>
    createFolioForReservation(res, taxSettings, `fol-${res.id}`)
  );

  const channelEvents: ChannelEvent[] = [
    {
      id: "cev-seed-1",
      direction: "outbound",
      channel: "Booking.com",
      type: "Initial Inventory Sync (Simulated)",
      status: "Simulated",
      message:
        "Synchronized Karachi Deluxe (2 rooms) and Islamabad Standard (3 rooms) starting 10 Dec 2026 (Simulated).",
      at: "2026-12-10T08:00:00.000Z",
    },
  ];

  const users: User[] = [
    {
      id: "usr-owner",
      name: "Tariq Mahmood (Owner)",
      email: "owner@paramount-demo.local",
      role: "Owner",
    },
    {
      id: "usr-manager",
      name: "Sana Raza (Manager)",
      email: "manager@paramount-demo.local",
      role: "Manager",
    },
    {
      id: "usr-frontdesk",
      name: "Bilal Ahmed (Front Desk)",
      email: "frontdesk@paramount-demo.local",
      role: "FrontDesk",
    },
    {
      id: "usr-housekeeping",
      name: "Nadia Khan (Housekeeping)",
      email: "housekeeping@paramount-demo.local",
      role: "Housekeeping",
    },
  ];

  return {
    properties,
    roomTypes,
    rooms,
    guests,
    reservations,
    folios,
    rateOverrides: [],
    taxSettings,
    channelEvents,
    users,
  };
}
