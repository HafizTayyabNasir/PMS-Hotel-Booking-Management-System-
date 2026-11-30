import type {
  ChannelEvent,
  Folio,
  Guest,
  Property,
  Reservation,
  Room,
  RoomType,
  TaxSettings,
} from "../types";
import { countAvailableByRoomType, getAvailableRooms } from "./availability";
import { createFolioForReservation } from "./folio";

export const DEMO_AGODA_EXTERNAL_REF = "AGD-DEMO-001";
export const DEMO_AGODA_CHECK_IN = "2026-12-10";
export const DEMO_AGODA_CHECK_OUT = "2026-12-11";

export interface SimulateAgodaResult {
  outcome: "created" | "duplicate" | "no_room";
  message: string;
  reservation?: Reservation;
  folio?: Folio;
  guest?: Guest;
  events: ChannelEvent[];
  remainingAvailability: number;
}

export function simulateAgodaBooking(params: {
  properties: Property[];
  roomTypes: RoomType[];
  rooms: Room[];
  reservations: Reservation[];
  guests: Guest[];
  taxSettings: TaxSettings;
  nowIso: string;
}): SimulateAgodaResult {
  const isbProperty = params.properties.find((p) => p.code === "ISB");
  const standardType = params.roomTypes.find(
    (rt) => rt.propertyId === isbProperty?.id && rt.name === "Standard"
  );

  if (!isbProperty || !standardType) {
    return {
      outcome: "no_room",
      message: "Islamabad Standard room type not configured.",
      events: [],
      remainingAvailability: 0,
    };
  }

  // Idempotency check for AGD-DEMO-001
  const existing = params.reservations.find(
    (r) =>
      r.externalRef === DEMO_AGODA_EXTERNAL_REF &&
      r.status !== "Cancelled" &&
      r.status !== "NoShow"
  );

  const currentAvail = countAvailableByRoomType(
    params.rooms,
    params.reservations,
    isbProperty.id,
    standardType.id,
    DEMO_AGODA_CHECK_IN,
    DEMO_AGODA_CHECK_OUT
  );

  if (existing) {
    return {
      outcome: "duplicate",
      message: `Already received: ${DEMO_AGODA_EXTERNAL_REF} (mapped to ${existing.ref}). No duplicate created.`,
      events: [
        {
          id: `cev-dup-${Date.now()}`,
          direction: "inbound",
          channel: "Agoda",
          type: "Booking Webhook (Duplicate Ignored)",
          externalRef: DEMO_AGODA_EXTERNAL_REF,
          status: "Simulated",
          message: `Already received ${DEMO_AGODA_EXTERNAL_REF}; idempotency check prevented duplicate.`,
          at: params.nowIso,
        },
      ],
      remainingAvailability: currentAvail,
    };
  }

  const freeRooms = getAvailableRooms(
    params.rooms,
    params.reservations,
    isbProperty.id,
    DEMO_AGODA_CHECK_IN,
    DEMO_AGODA_CHECK_OUT,
    standardType.id
  );

  if (freeRooms.length === 0) {
    return {
      outcome: "no_room",
      message:
        "No free Standard room available in Islamabad for 10 Dec 2026.",
      events: [
        {
          id: `cev-noroom-${Date.now()}`,
          direction: "inbound",
          channel: "Agoda",
          type: "Booking Failed (No Availability)",
          externalRef: DEMO_AGODA_EXTERNAL_REF,
          status: "Error",
          message:
            "Simulated Agoda booking rejected: no free Standard room in Islamabad on 10 Dec 2026.",
          at: params.nowIso,
        },
      ],
      remainingAvailability: 0,
    };
  }

  const assignedRoom = freeRooms[0];
  const guestId = `gst-agoda-${Date.now()}`;
  const guest: Guest = {
    id: guestId,
    name: "Agoda Demo Guest",
    phone: "+92-300-0009901",
    email: "agoda.demo@example.com",
    idDoc: "DEMO-AGD-9901",
    vip: false,
    notes: "Created via Simulated Agoda Channel Sync",
  };

  const existingIsbCount = params.reservations.filter(
    (r) => r.propertyId === isbProperty.id
  ).length;
  const ref = `ISB-${String(existingIsbCount + 1).padStart(4, "0")}`;
  const resId = `res-agoda-${Date.now()}`;

  const reservation: Reservation = {
    id: resId,
    ref,
    propertyId: isbProperty.id,
    roomId: assignedRoom.id,
    guestId,
    checkIn: DEMO_AGODA_CHECK_IN,
    checkOut: DEMO_AGODA_CHECK_OUT,
    nightlyRate: standardType.baseRate,
    source: "Agoda",
    externalRef: DEMO_AGODA_EXTERNAL_REF,
    status: "Confirmed",
    notes: "Simulated inbound Agoda booking",
    createdAt: params.nowIso,
  };

  const folio = createFolioForReservation(
    reservation,
    params.taxSettings,
    `fol-${resId}`
  );

  const remainingAvailability = currentAvail - 1;

  const events: ChannelEvent[] = [
    {
      id: `cev-in-${Date.now()}`,
      direction: "inbound",
      channel: "Agoda",
      type: "New Booking (Simulated)",
      externalRef: DEMO_AGODA_EXTERNAL_REF,
      status: "Simulated",
      message: `Received ${DEMO_AGODA_EXTERNAL_REF} -> ${ref} (Islamabad Room ${assignedRoom.number}, 10-11 Dec 2026).`,
      at: params.nowIso,
    },
    {
      id: `cev-out-${Date.now() + 1}`,
      direction: "outbound",
      channel: "Booking.com",
      type: "Availability Update (Simulated)",
      status: "Simulated",
      message: `Pushed Islamabad Standard availability = ${remainingAvailability} for 10 Dec 2026 (Simulated).`,
      at: params.nowIso,
    },
  ];

  return {
    outcome: "created",
    message: `Simulated Agoda booking ${DEMO_AGODA_EXTERNAL_REF} confirmed as ${ref} in Room ${assignedRoom.number}.`,
    reservation,
    folio,
    guest,
    events,
    remainingAvailability,
  };
}
