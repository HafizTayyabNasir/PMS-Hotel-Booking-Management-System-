"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import {
  addDaysToDate,
  cn,
  formatDateDisplay,
  formatDateShort,
  getDateRangeArray,
} from "@/lib/format";
import { DEMO_RANGE_DAYS } from "@/lib/store/seed";
import { isActiveBookingStatus } from "@/lib/domain/availability";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";

const STATUS_BAR_STYLES: Record<string, string> = {
  Confirmed: "bg-[#0E9AA7] text-white border-[#0B838E]",
  CheckedIn: "bg-emerald-600 text-white border-emerald-700",
  CheckedOut: "bg-slate-400 text-white border-slate-500",
};

export default function CalendarPage() {
  const router = useRouter();
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);
  const setSelectedStartDate = usePmsStore((s) => s.setSelectedStartDate);
  const openNewBookingDrawer = usePmsStore((s) => s.openNewBookingDrawer);

  const activeProperty =
    properties.find((p) => p.id === selectedPropertyId) ?? properties[0];

  const dates = useMemo(
    () => getDateRangeArray(selectedStartDate, DEMO_RANGE_DAYS),
    [selectedStartDate]
  );

  const propertyRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === activeProperty?.id),
    [rooms, activeProperty]
  );

  const getReservationForCell = (roomId: string, dateStr: string) => {
    return reservations.find(
      (r) =>
        r.roomId === roomId &&
        isActiveBookingStatus(r.status) &&
        dateStr >= r.checkIn &&
        dateStr < r.checkOut
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Room Calendar — {activeProperty?.name}
          </h1>
          <p className="text-sm text-slate-500">
            Click an available cell to create a booking, or click a booking bar
            to manage the stay.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setSelectedStartDate(addDaysToDate(selectedStartDate, -7))
            }
          >
            <ChevronLeft className="h-4 w-4" />
            Prev 7d
          </Button>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            {formatDateDisplay(dates[0])} –{" "}
            {formatDateDisplay(dates[dates.length - 1])}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setSelectedStartDate(addDaysToDate(selectedStartDate, 7))
            }
          >
            Next 7d
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#0E9AA7]" />
          <span>Confirmed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-600" />
          <span>Checked In</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-slate-200 bg-white" />
          <span>Available (click to book)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="bg-hatched h-3 w-3 rounded border border-slate-300" />
          <span>Out of Order</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="w-48 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Room
              </th>
              {dates.map((d) => (
                <th
                  key={d}
                  className="border-l border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-700"
                >
                  {formatDateShort(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {propertyRooms.map((room) => {
              const rt = roomTypes.find((t) => t.id === room.roomTypeId);
              const isOOO = room.condition === "OutOfOrder";

              return (
                <tr key={room.id} className="h-16">
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          Room {room.number}
                        </div>
                        <div className="text-xs text-slate-500">{rt?.name}</div>
                      </div>
                      <StatusChip status={room.condition} />
                    </div>
                  </td>

                  {dates.map((dateStr) => {
                    if (isOOO) {
                      return (
                        <td
                          key={dateStr}
                          title={room.maintenanceNote || "Out of Order"}
                          className="bg-hatched border-l border-slate-200 p-1.5 text-center"
                        >
                          <span className="text-[11px] font-medium text-slate-500">
                            Out of Order
                          </span>
                        </td>
                      );
                    }

                    const res = getReservationForCell(room.id, dateStr);
                    if (res) {
                      const guest = guests.find((g) => g.id === res.guestId);
                      const isStart = res.checkIn === dateStr || dateStr === dates[0];
                      return (
                        <td
                          key={dateStr}
                          className="border-l border-slate-200 p-1"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/reservations/${res.id}`)
                            }
                            className={cn(
                              "flex h-11 w-full flex-col justify-center rounded-md border px-2 text-left text-xs transition-opacity hover:opacity-90 cursor-pointer",
                              STATUS_BAR_STYLES[res.status] ??
                                "bg-slate-600 text-white"
                            )}
                            title={`${res.ref} • ${guest?.name} (${res.checkIn} to ${res.checkOut})`}
                          >
                            {isStart ? (
                              <>
                                <span className="truncate font-semibold">
                                  {guest?.name ?? "Guest"}
                                </span>
                                <span className="truncate text-[10px] opacity-90">
                                  {res.ref}
                                </span>
                              </>
                            ) : (
                              <span className="truncate text-[10px] opacity-90">
                                {res.ref} (cont.)
                              </span>
                            )}
                          </button>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={dateStr}
                        className="border-l border-slate-200 p-1"
                      >
                        <button
                          type="button"
                          aria-label={`Book Room ${room.number} on ${dateStr}`}
                          onClick={() =>
                            openNewBookingDrawer({
                              propertyId: room.propertyId,
                              roomId: room.id,
                              checkIn: dateStr,
                              checkOut: addDaysToDate(dateStr, 1),
                            })
                          }
                          className="group flex h-11 w-full items-center justify-center rounded-md border border-transparent text-xs text-slate-400 transition-colors hover:border-[#0E9AA7]/40 hover:bg-teal-50/60 hover:text-[#0E9AA7] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
