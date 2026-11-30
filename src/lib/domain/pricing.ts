import { differenceInCalendarDays, parseISO } from "date-fns";
import type { RateOverride } from "../types";
import { addDaysToDate } from "../format";

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const nights = differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn));
  return nights > 0 ? nights : 0;
}

export function findRateOverrideForDate(
  overrides: RateOverride[],
  propertyId: string,
  roomTypeId: string,
  dateStr: string
): RateOverride | undefined {
  // Latest override matching the date takes precedence
  const matching = overrides.filter(
    (o) =>
      o.propertyId === propertyId &&
      o.roomTypeId === roomTypeId &&
      dateStr >= o.startDate &&
      dateStr <= o.endDate
  );
  return matching[matching.length - 1];
}

export function validateRateConstraints(
  overrides: RateOverride[],
  propertyId: string,
  roomTypeId: string,
  checkIn: string,
  checkOut: string
): { valid: boolean; reason?: string } {
  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return {
      valid: false,
      reason: "Check-out must be strictly after check-in.",
    };
  }

  for (let i = 0; i < nights; i++) {
    const nightDate = addDaysToDate(checkIn, i);
    const override = findRateOverrideForDate(
      overrides,
      propertyId,
      roomTypeId,
      nightDate
    );
    if (override?.stopSell) {
      return {
        valid: false,
        reason: `Stop sell is active on ${nightDate} for this room type.`,
      };
    }
    if (override?.minStay && nights < override.minStay) {
      return {
        valid: false,
        reason: `Minimum stay of ${override.minStay} night(s) required for ${nightDate}.`,
      };
    }
  }

  return { valid: true };
}

export function calculateStayPricing(params: {
  baseRate: number;
  overrides: RateOverride[];
  propertyId: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  customNightlyRate?: number;
}): {
  nights: number;
  effectiveNightlyRate: number;
  roomSubtotal: number;
} {
  const nights = calculateNights(params.checkIn, params.checkOut);
  if (nights <= 0) {
    return { nights: 0, effectiveNightlyRate: params.baseRate, roomSubtotal: 0 };
  }

  if (typeof params.customNightlyRate === "number" && params.customNightlyRate > 0) {
    return {
      nights,
      effectiveNightlyRate: params.customNightlyRate,
      roomSubtotal: nights * params.customNightlyRate,
    };
  }

  let total = 0;
  for (let i = 0; i < nights; i++) {
    const nightDate = addDaysToDate(params.checkIn, i);
    const override = findRateOverrideForDate(
      params.overrides,
      params.propertyId,
      params.roomTypeId,
      nightDate
    );
    total += override ? override.rate : params.baseRate;
  }

  return {
    nights,
    effectiveNightlyRate: Math.round(total / nights),
    roomSubtotal: total,
  };
}
