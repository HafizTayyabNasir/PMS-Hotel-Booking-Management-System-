import { describe, it, expect } from "vitest";
import { createSeedState } from "@/lib/store/seed";
import {
  datesOverlap,
  isRoomAvailable,
  countAvailableByRoomType,
} from "@/lib/domain/availability";
import {
  calculateNights,
  calculateStayPricing,
  validateRateConstraints,
} from "@/lib/domain/pricing";
import { calculateTaxAndTotal } from "@/lib/domain/tax";
import {
  calculateFolioTotals,
  canCheckOutReservation,
  createFolioForReservation,
  createPaymentRecord,
  generateNextInvoiceNumber,
  validatePaymentAmount,
} from "@/lib/domain/folio";
import {
  canCheckInReservation,
  validateBookingRequest,
} from "@/lib/domain/booking";
import { simulateAgodaBooking } from "@/lib/domain/channel";

describe("Paramount PMS Domain Rules", () => {
  it("Rule 1: Overlap uses half-open [checkIn, checkOut) so check-out day is free", () => {
    expect(datesOverlap("2026-12-10", "2026-12-12", "2026-12-12", "2026-12-14")).toBe(false);
    expect(datesOverlap("2026-12-10", "2026-12-13", "2026-12-12", "2026-12-14")).toBe(true);

    const seed = createSeedState();
    const room102 = seed.rooms.find((r) => r.id === "rm-khi-102")!;
    // Seed has Confirmed booking 12-13 Dec on 102
    expect(isRoomAvailable(room102, seed.reservations, "2026-12-10", "2026-12-12").available).toBe(true);
    expect(isRoomAvailable(room102, seed.reservations, "2026-12-13", "2026-12-15").available).toBe(true);
    expect(isRoomAvailable(room102, seed.reservations, "2026-12-12", "2026-12-14").available).toBe(false);

    // Cancelled / NoShow do not block
    const cancelledRes = seed.reservations.map((r) => ({ ...r, status: "Cancelled" as const }));
    expect(isRoomAvailable(room102, cancelledRes, "2026-12-12", "2026-12-13").available).toBe(true);

    // OutOfOrder rooms cannot be booked
    const oooRoom = { ...room102, condition: "OutOfOrder" as const };
    expect(isRoomAvailable(oooRoom, [], "2026-12-10", "2026-12-11").available).toBe(false);
  });

  it("Rule 2: Booking validation requires guest name, valid room, checkOut > checkIn, and no overlap", () => {
    const seed = createSeedState();
    const room101 = seed.rooms.find((r) => r.id === "rm-khi-101")!;
    const room102 = seed.rooms.find((r) => r.id === "rm-khi-102")!;

    expect(
      validateBookingRequest({
        guestName: "   ",
        room: room101,
        reservations: seed.reservations,
        overrides: [],
        checkIn: "2026-12-10",
        checkOut: "2026-12-11",
      }).valid
    ).toBe(false);

    expect(
      validateBookingRequest({
        guestName: "Test Guest",
        room: room101,
        reservations: seed.reservations,
        overrides: [],
        checkIn: "2026-12-12",
        checkOut: "2026-12-12",
      }).valid
    ).toBe(false);

    expect(
      validateBookingRequest({
        guestName: "Test Guest",
        room: room102,
        reservations: seed.reservations,
        overrides: [],
        checkIn: "2026-12-12",
        checkOut: "2026-12-13",
      }).valid
    ).toBe(false);

    expect(
      validateBookingRequest({
        guestName: "Test Guest",
        room: room101,
        reservations: seed.reservations,
        overrides: [],
        checkIn: "2026-12-10",
        checkOut: "2026-12-11",
      }).valid
    ).toBe(true);
  });

  it("Rule 3: Pricing calculates nights x rate, applies RateOverride, honors minStay and stopSell", () => {
    expect(calculateNights("2026-12-10", "2026-12-13")).toBe(3);

    const overrides = [
      {
        id: "ro-1",
        propertyId: "prop-khi",
        roomTypeId: "rt-khi-deluxe",
        startDate: "2026-12-11",
        endDate: "2026-12-12",
        rate: 10000,
        minStay: 2,
      },
      {
        id: "ro-2",
        propertyId: "prop-khi",
        roomTypeId: "rt-khi-deluxe",
        startDate: "2026-12-15",
        endDate: "2026-12-15",
        rate: 12000,
        stopSell: true,
      },
    ];

    const pricing = calculateStayPricing({
      baseRate: 8000,
      overrides,
      propertyId: "prop-khi",
      roomTypeId: "rt-khi-deluxe",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
    });
    // 10 Dec = 8,000; 11 Dec = 10,000 -> 18,000
    expect(pricing.nights).toBe(2);
    expect(pricing.roomSubtotal).toBe(18000);

    // minStay 2 violated by 1-night stay on 11 Dec
    expect(
      validateRateConstraints(overrides, "prop-khi", "rt-khi-deluxe", "2026-12-11", "2026-12-12").valid
    ).toBe(false);

    // stopSell on 15 Dec
    expect(
      validateRateConstraints(overrides, "prop-khi", "rt-khi-deluxe", "2026-12-15", "2026-12-16").valid
    ).toBe(false);
  });

  it("Rule 4: Tax calculation (exclusive vs inclusive) & folio tax snapshot isolation", () => {
    const excl = calculateTaxAndTotal(8000, {
      name: "Sample tax",
      rate: 10,
      inclusive: false,
      serviceChargeRate: 0,
      effectiveFrom: "2026-12-01",
    });
    expect(excl.taxAmount).toBe(800);
    expect(excl.total).toBe(8800);

    const incl = calculateTaxAndTotal(8800, {
      name: "Sample tax",
      rate: 10,
      inclusive: true,
      serviceChargeRate: 0,
      effectiveFrom: "2026-12-01",
    });
    expect(incl.netAmount).toBe(8000);
    expect(incl.taxAmount).toBe(800);
    expect(incl.total).toBe(8800);

    // Snapshot isolation
    const seed = createSeedState();
    const folio = createFolioForReservation(seed.reservations[0], seed.taxSettings, "fol-test");
    seed.taxSettings.rate = 25; // mutate later settings
    expect(folio.taxSnapshot.rate).toBe(10);
    expect(calculateFolioTotals(folio).total).toBe(8800);
  });

  it("Rules 5, 6, 7, 8: Worked example (8,000 + 10% = 8,800; pay 3,000 -> 5,800; pay 5,800 -> 0 -> check out OK)", () => {
    const seed = createSeedState();
    const res = { ...seed.reservations[0] };
    expect(canCheckInReservation(res).allowed).toBe(true);
    res.status = "CheckedIn";
    expect(canCheckInReservation(res).allowed).toBe(false);

    let folio = createFolioForReservation(res, seed.taxSettings, "fol-worked");
    expect(calculateFolioTotals(folio).total).toBe(8800);

    expect(validatePaymentAmount(0).valid).toBe(false);
    expect(validatePaymentAmount(-500).valid).toBe(false);

    folio = {
      ...folio,
      payments: [
        ...folio.payments,
        createPaymentRecord({
          id: "p1",
          folioId: folio.id,
          amount: 3000,
          method: "Cash",
          at: "2026-12-12T12:00:00.000Z",
        }),
      ],
    };
    expect(calculateFolioTotals(folio).balance).toBe(5800);
    expect(canCheckOutReservation(res, folio).allowed).toBe(false);

    folio = {
      ...folio,
      payments: [
        ...folio.payments,
        createPaymentRecord({
          id: "p2",
          folioId: folio.id,
          amount: 5800,
          method: "Card",
          at: "2026-12-13T10:00:00.000Z",
        }),
      ],
    };
    expect(calculateFolioTotals(folio).balance).toBe(0);
    expect(canCheckOutReservation(res, folio).allowed).toBe(true);

    const invNo = generateNextInvoiceNumber("KHI", seed.folios);
    expect(invNo).toBe("INV-KHI-0001");
  });

  it("Rule 13: Simulated Agoda booking AGD-DEMO-001 is idempotent and updates Islamabad availability 3 -> 2", () => {
    const seed = createSeedState();
    const isbId = "prop-isb";
    const rtId = "rt-isb-standard";

    expect(
      countAvailableByRoomType(seed.rooms, seed.reservations, isbId, rtId, "2026-12-10", "2026-12-11")
    ).toBe(3);

    const first = simulateAgodaBooking({
      properties: seed.properties,
      roomTypes: seed.roomTypes,
      rooms: seed.rooms,
      reservations: seed.reservations,
      guests: seed.guests,
      taxSettings: seed.taxSettings,
      nowIso: "2026-12-10T09:00:00.000Z",
    });

    expect(first.outcome).toBe("created");
    expect(first.remainingAvailability).toBe(2);
    expect(first.reservation?.externalRef).toBe("AGD-DEMO-001");
    expect(first.reservation?.source).toBe("Agoda");
    expect(first.events.some((e) => e.channel === "Booking.com" && e.direction === "outbound")).toBe(true);

    const nextReservations = [first.reservation!, ...seed.reservations];

    const second = simulateAgodaBooking({
      properties: seed.properties,
      roomTypes: seed.roomTypes,
      rooms: seed.rooms,
      reservations: nextReservations,
      guests: seed.guests,
      taxSettings: seed.taxSettings,
      nowIso: "2026-12-10T09:05:00.000Z",
    });

    expect(second.outcome).toBe("duplicate");
    expect(second.message).toContain("Already received");
    expect(second.remainingAvailability).toBe(2);
  });
});
