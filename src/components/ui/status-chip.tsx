import { cn } from "@/lib/format";
import type { ReservationStatus, RoomCondition } from "@/lib/types";

type ChipVariant =
  | ReservationStatus
  | RoomCondition
  | "Simulated"
  | "Error"
  | "Paid"
  | "Unpaid"
  | "VIP";

const CHIP_STYLES: Record<ChipVariant, { label: string; classes: string }> = {
  // Reservation Status
  Confirmed: {
    label: "Confirmed",
    classes: "bg-teal-50 text-[#0E9AA7] border-teal-200",
  },
  CheckedIn: {
    label: "Checked In",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  CheckedOut: {
    label: "Checked Out",
    classes: "bg-slate-100 text-slate-700 border-slate-200",
  },
  Cancelled: {
    label: "Cancelled",
    classes: "bg-rose-50 text-rose-700 border-rose-200",
  },
  NoShow: {
    label: "No-show",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  // Room Condition
  Available: {
    label: "Available",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Occupied: {
    label: "Occupied",
    classes: "bg-sky-50 text-sky-700 border-sky-200",
  },
  Dirty: {
    label: "Dirty",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Clean: {
    label: "Clean",
    classes: "bg-teal-50 text-[#0E9AA7] border-teal-200",
  },
  OutOfOrder: {
    label: "Out of Order",
    classes: "bg-rose-50 text-rose-700 border-rose-200",
  },
  // Other
  Simulated: {
    label: "Simulated",
    classes: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  Error: {
    label: "Error",
    classes: "bg-rose-50 text-rose-700 border-rose-200",
  },
  Paid: {
    label: "Paid",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Unpaid: {
    label: "Unpaid",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  VIP: {
    label: "VIP",
    classes: "bg-purple-50 text-purple-700 border-purple-200",
  },
};

export function StatusChip({
  status,
  className,
}: {
  status: ChipVariant;
  className?: string;
}) {
  const cfg = CHIP_STYLES[status] ?? {
    label: String(status),
    classes: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        cfg.classes,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}
