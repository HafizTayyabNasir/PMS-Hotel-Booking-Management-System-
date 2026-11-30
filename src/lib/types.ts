import { z } from "zod";

export type PropertyCode = "KHI" | "ISB";

export interface Property {
  id: string;
  name: string;
  city: string;
  code: PropertyCode;
  address: string;
  phone: string;
}

export interface RoomType {
  id: string;
  propertyId: string;
  name: string;
  baseRate: number;
}

export const RoomConditionValues = [
  "Available",
  "Occupied",
  "Dirty",
  "Clean",
  "OutOfOrder",
] as const;
export type RoomCondition = (typeof RoomConditionValues)[number];

export interface Room {
  id: string;
  propertyId: string;
  number: string;
  roomTypeId: string;
  condition: RoomCondition;
  maintenanceNote: string;
}

export interface Guest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  idDoc?: string;
  vip: boolean;
  notes: string;
}

export const ReservationSourceValues = [
  "Direct",
  "WalkIn",
  "BookingCom",
  "Agoda",
] as const;
export type ReservationSource = (typeof ReservationSourceValues)[number];

export const ReservationStatusValues = [
  "Confirmed",
  "CheckedIn",
  "CheckedOut",
  "Cancelled",
  "NoShow",
] as const;
export type ReservationStatus = (typeof ReservationStatusValues)[number];

export interface Reservation {
  id: string;
  ref: string;
  propertyId: string;
  roomId: string;
  guestId: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nightlyRate: number;
  source: ReservationSource;
  externalRef?: string;
  status: ReservationStatus;
  notes: string;
  createdAt: string;
}

export interface TaxSettings {
  name: string;
  rate: number; // percentage e.g. 10
  inclusive: boolean;
  serviceChargeRate: number; // percentage e.g. 0
  effectiveFrom: string; // YYYY-MM-DD
}

export interface FolioCharge {
  id: string;
  description: string;
  amount: number;
  category: "Room" | "Service" | "Other";
  at: string;
}

export const PaymentMethodValues = ["Cash", "Card", "BankTransfer"] as const;
export type PaymentMethod = (typeof PaymentMethodValues)[number];

export interface Payment {
  id: string;
  folioId: string;
  amount: number;
  method: PaymentMethod;
  at: string;
}

export interface Folio {
  id: string;
  reservationId: string;
  charges: FolioCharge[];
  taxSnapshot: TaxSettings;
  payments: Payment[];
  invoiceNo?: string;
  issuedAt?: string;
}

export interface RateOverride {
  id: string;
  propertyId: string;
  roomTypeId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (inclusive for rate calendar)
  rate: number;
  minStay?: number;
  stopSell?: boolean;
}

export interface ChannelEvent {
  id: string;
  direction: "inbound" | "outbound";
  channel: "Booking.com" | "Agoda";
  type: string;
  externalRef?: string;
  status: "Simulated" | "Error";
  message: string;
  at: string;
}

export const UserRoleValues = [
  "Owner",
  "Manager",
  "FrontDesk",
  "Housekeeping",
] as const;
export type UserRole = (typeof UserRoleValues)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Zod Schemas
export const bookingFormSchema = z
  .object({
    guestName: z.string().trim().min(1, "Guest name is required"),
    guestPhone: z.string().trim().min(1, "Phone number is required"),
    guestEmail: z
      .string()
      .trim()
      .email("Invalid email address")
      .optional()
      .or(z.literal("")),
    propertyId: z.string().min(1, "Property is required"),
    roomId: z.string().min(1, "Room is required"),
    checkIn: z.string().min(1, "Check-in date is required"),
    checkOut: z.string().min(1, "Check-out date is required"),
    nightlyRate: z.coerce.number().positive("Nightly rate must be positive"),
    source: z.enum(ReservationSourceValues),
    notes: z.string().optional().default(""),
  })
  .refine((d) => d.checkOut > d.checkIn, {
    message: "Check-out must be strictly after check-in",
    path: ["checkOut"],
  });

export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const paymentFormSchema = z.object({
  amount: z.coerce.number().positive("Payment amount must be greater than zero"),
  method: z.enum(PaymentMethodValues),
});

export const guestFormSchema = z.object({
  name: z.string().trim().min(1, "Guest name is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  email: z
    .string()
    .trim()
    .email("Invalid email")
    .optional()
    .or(z.literal("")),
  idDoc: z.string().trim().optional().default(""),
  vip: z.boolean().default(false),
  notes: z.string().optional().default(""),
});

export const taxSettingsSchema = z.object({
  name: z.string().trim().min(1, "Tax name is required"),
  rate: z.coerce.number().min(0, "Rate cannot be negative").max(100),
  inclusive: z.boolean(),
  serviceChargeRate: z.coerce.number().min(0).max(100),
  effectiveFrom: z.string().min(1, "Effective date is required"),
});

export const rateOverrideSchema = z
  .object({
    propertyId: z.string().min(1),
    roomTypeId: z.string().min(1),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    rate: z.coerce.number().positive("Rate must be positive"),
    minStay: z.coerce.number().int().min(1).optional(),
    stopSell: z.boolean().optional(),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });
