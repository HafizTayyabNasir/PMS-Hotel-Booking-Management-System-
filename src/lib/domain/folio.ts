import type {
  Folio,
  Payment,
  PaymentMethod,
  PropertyCode,
  Reservation,
  TaxSettings,
} from "../types";
import { calculateNights } from "./pricing";
import { calculateTaxAndTotal } from "./tax";

export interface FolioTotals {
  roomCharges: number;
  otherCharges: number;
  subtotal: number;
  netAmount: number;
  taxAmount: number;
  serviceCharge: number;
  total: number;
  paid: number;
  balance: number;
}

export function createFolioForReservation(
  reservation: Reservation,
  taxSettings: TaxSettings,
  folioId: string
): Folio {
  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  const amount = nights * reservation.nightlyRate;

  return {
    id: folioId,
    reservationId: reservation.id,
    charges: [
      {
        id: `chg-${folioId}-1`,
        description: `Room Stay (${nights} night${nights === 1 ? "" : "s"} @ ${reservation.nightlyRate.toLocaleString("en-US")})`,
        amount,
        category: "Room",
        at: reservation.createdAt,
      },
    ],
    // Snapshot tax settings by value so future settings changes never affect existing folios
    taxSnapshot: { ...taxSettings },
    payments: [],
  };
}

export function calculateFolioTotals(folio: Folio): FolioTotals {
  const roomCharges = folio.charges
    .filter((c) => c.category === "Room")
    .reduce((sum, c) => sum + c.amount, 0);

  const otherCharges = folio.charges
    .filter((c) => c.category !== "Room")
    .reduce((sum, c) => sum + c.amount, 0);

  const subtotal = roomCharges + otherCharges;
  const breakdown = calculateTaxAndTotal(subtotal, folio.taxSnapshot);
  const paid = folio.payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = breakdown.total - paid;

  return {
    roomCharges,
    otherCharges,
    subtotal,
    netAmount: breakdown.netAmount,
    taxAmount: breakdown.taxAmount,
    serviceCharge: breakdown.serviceCharge,
    total: breakdown.total,
    paid,
    balance,
  };
}

export function validatePaymentAmount(amount: number): {
  valid: boolean;
  reason?: string;
} {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      valid: false,
      reason: "Payment amount must be greater than zero.",
    };
  }
  return { valid: true };
}

export function createPaymentRecord(params: {
  id: string;
  folioId: string;
  amount: number;
  method: PaymentMethod;
  at: string;
}): Payment {
  return {
    id: params.id,
    folioId: params.folioId,
    amount: Math.round(params.amount),
    method: params.method,
    at: params.at,
  };
}

export function canCheckOutReservation(
  reservation: Reservation,
  folio: Folio
): { allowed: boolean; reason?: string } {
  if (reservation.status !== "CheckedIn") {
    return {
      allowed: false,
      reason: "Only Checked In reservations can be checked out.",
    };
  }

  const { balance } = calculateFolioTotals(folio);
  if (balance !== 0) {
    return {
      allowed: false,
      reason:
        balance > 0
          ? `Outstanding balance of PKR ${balance.toLocaleString("en-US")} must be settled before check-out.`
          : `Folio has a negative balance of PKR ${Math.abs(balance).toLocaleString("en-US")}.`,
    };
  }

  return { allowed: true };
}

export function generateNextInvoiceNumber(
  propertyCode: PropertyCode,
  existingFolios: Folio[]
): string {
  const prefix = `INV-${propertyCode}-`;
  const existingNumbers = existingFolios
    .map((f) => f.invoiceNo)
    .filter((n): n is string => Boolean(n && n.startsWith(prefix)))
    .map((n) => parseInt(n.replace(prefix, ""), 10))
    .filter((n) => !Number.isNaN(n));

  const next = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}
