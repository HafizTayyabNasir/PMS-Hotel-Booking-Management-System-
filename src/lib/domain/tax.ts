import type { TaxSettings } from "../types";

export interface TaxBreakdown {
  netAmount: number;
  taxAmount: number;
  serviceCharge: number;
  total: number;
}

export function calculateTaxAndTotal(
  subtotal: number,
  tax: TaxSettings
): TaxBreakdown {
  if (subtotal <= 0) {
    return { netAmount: 0, taxAmount: 0, serviceCharge: 0, total: 0 };
  }

  const serviceCharge = Math.round(subtotal * (tax.serviceChargeRate / 100));

  if (tax.inclusive) {
    const divisor = 1 + tax.rate / 100;
    const netAmount = Math.round(subtotal / divisor);
    const taxAmount = subtotal - netAmount;
    const total = subtotal + serviceCharge;
    return { netAmount, taxAmount, serviceCharge, total };
  }

  const taxAmount = Math.round(subtotal * (tax.rate / 100));
  const total = subtotal + taxAmount + serviceCharge;
  return {
    netAmount: subtotal,
    taxAmount,
    serviceCharge,
    total,
  };
}
