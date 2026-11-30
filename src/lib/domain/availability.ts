import type { Reservation, Room } from "../types";

/**
 * Checks whether two half-open date intervals [startA, endA) and [startB, endB) overlap.
 * Check-out day is free for the next guest.
 */
export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && startB < endA;
}

export function isActiveBookingStatus(status: Reservation["status"]): boolean {
  return status === "Confirmed" || status === "CheckedIn";
}

export function isRoomAvailable(
  room: Room,
  reservations: Reservation[],
  checkIn: string,
  checkOut: string,
  excludeReservationId?: string
): { available: boolean; reason?: string; conflictingRef?: string } {
  if (room.condition === "OutOfOrder") {
    return {
      available: false,
      reason: `Room ${room.number} is Out of Order and cannot be booked.`,
    };
  }

  if (checkOut <= checkIn) {
    return {
      available: false,
      reason: "Check-out date must be strictly after check-in date.",
    };
  }

  const conflict = reservations.find(
    (r) =>
      r.id !== excludeReservationId &&
      r.roomId === room.id &&
      isActiveBookingStatus(r.status) &&
      datesOverlap(checkIn, checkOut, r.checkIn, r.checkOut)
  );

  if (conflict) {
    return {
      available: false,
      reason: `Room ${room.number} already has an active booking (${conflict.ref}) for overlapping dates (${conflict.checkIn} to ${conflict.checkOut}).`,
      conflictingRef: conflict.ref,
    };
  }

  return { available: true };
}

export function getAvailableRooms(
  rooms: Room[],
  reservations: Reservation[],
  propertyId: string,
  checkIn: string,
  checkOut: string,
  roomTypeId?: string,
  excludeReservationId?: string
): Room[] {
  return rooms.filter((room) => {
    if (room.propertyId !== propertyId) return false;
    if (roomTypeId && room.roomTypeId !== roomTypeId) return false;
    return isRoomAvailable(
      room,
      reservations,
      checkIn,
      checkOut,
      excludeReservationId
    ).available;
  });
}

export function countAvailableByRoomType(
  rooms: Room[],
  reservations: Reservation[],
  propertyId: string,
  roomTypeId: string,
  checkIn: string,
  checkOut: string
): number {
  return getAvailableRooms(
    rooms,
    reservations,
    propertyId,
    checkIn,
    checkOut,
    roomTypeId
  ).length;
}
