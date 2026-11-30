import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, addDays, eachDayOfInterval } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPKR(amount: number): string {
  const rounded = Math.round(amount);
  return `PKR ${rounded.toLocaleString("en-US")}`;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), "dd MMM");
  } catch {
    return dateStr;
  }
}

export function formatDateTimeDisplay(isoStr: string): string {
  if (!isoStr) return "";
  try {
    return format(parseISO(isoStr), "dd MMM yyyy, HH:mm");
  } catch {
    return isoStr;
  }
}

export function getDateRangeArray(startDate: string, days: number): string[] {
  const start = parseISO(startDate);
  const end = addDays(start, days - 1);
  return eachDayOfInterval({ start, end }).map((d) => format(d, "yyyy-MM-dd"));
}

export function addDaysToDate(dateStr: string, days: number): string {
  return format(addDays(parseISO(dateStr), days), "yyyy-MM-dd");
}
