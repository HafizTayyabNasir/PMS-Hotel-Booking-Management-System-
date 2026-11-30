import type {
  RateOverride,
  Reservation,
  Room,
} from "../types";
import { isRoomAvailable } from "./availability";
import { calculateNights, validateRateConstraints } from "./pricing";

export function validateBookingRequest(params: {
  guestName: string;
  room: Room | undefined;
  reservations: Reservation[];
  overrides: RateOverride[];
  checkIn: string;
  checkOut: string;
  excludeReservationId?: string;
}): { valid: boolean; reason?: string } {
  if (!params.guestName.trim()) {
    return { valid: false, reason: "Guest name is required." };
  }
  if (!params.room) {
    return { valid: false, reason: "A valid room must be selected." };
  }
  if (calculateNights(params.checkIn, params.checkOut) <= 0) {
    return {
      valid: false,
      reason: "Check-out date must be strictly after check-in date.",
    };
  }

  const availability = isRoomAvailable(
    params.room,
    params.reservations,
    params.checkIn,
    params.checkOut,
    params.excludeReservationId
  );
  if (!availability.available) {
    return { valid: false, reason: availability.reason };
  }

  const rateCheck = validateRateConstraints(
    params.overrides,
    params.room.propertyId,
    params.room.roomTypeId,
    params.checkIn,
    params.checkOut
  );
  if (!rateCheck.valid) {
    return { valid: false, reason: rateCheck.reason };
  }

  return { valid: true };
}

export function canCheckInReservation(reservation: Reservation): {
  allowed: boolean;
  reason?: string;
} {
  if (reservation.status !== "Confirmed") {
    return {
      allowed: false,
      reason: `Cannot check in a reservation with status "${reservation.status}". Only Confirmed reservations can be checked in.`,
    };
  }
  return { allowed: true };
}

export function canCancelOrNoShowReservation(reservation: Reservation): {
  allowed: boolean;
  reason?: string;
} {
  if (reservation.status !== "Confirmed") {
    return {
      allowed: false,
      reason: `Only Confirmed reservations can be cancelled or marked No-show (current status: ${reservation.status}).`,
    };
  }
  return { allowed: true };
}
