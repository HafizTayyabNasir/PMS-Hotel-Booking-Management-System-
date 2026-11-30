"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Link2,
  RefreshCw,
  Zap,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import {
  addDaysToDate,
  formatDateDisplay,
  formatDateShort,
  formatDateTimeDisplay,
  formatPKR,
  getDateRangeArray,
} from "@/lib/format";
import { DEMO_RANGE_DAYS } from "@/lib/store/seed";
import { countAvailableByRoomType } from "@/lib/domain/availability";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { useToast } from "@/components/ui/toast";

export default function ChannelManagerPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const rooms = usePmsStore((s) => s.rooms);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const channelEvents = usePmsStore((s) => s.channelEvents);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);

  const triggerSimulatedAgodaBooking = usePmsStore(
    (s) => s.triggerSimulatedAgodaBooking
  );
  const addChannelEvent = usePmsStore((s) => s.addChannelEvent);

  const [lastResultMsg, setLastResultMsg] = useState<string | null>(null);

  const dates = useMemo(
    () => getDateRangeArray(selectedStartDate, DEMO_RANGE_DAYS),
    [selectedStartDate]
  );

  const inboundChannelReservations = useMemo(
    () =>
      reservations.filter(
        (r) => r.source === "Agoda" || r.source === "BookingCom"
      ),
    [reservations]
  );

  const handleSimulateAgoda = () => {
    const res = triggerSimulatedAgodaBooking();
    setLastResultMsg(res.message);
    toast({
      title: res.ok ? "Simulated Sync" : "Sync Rejected",
      description: res.message,
      type: res.ok ? "info" : "error",
    });
  };

  const handleSimulateError = () => {
    addChannelEvent({
      direction: "outbound",
      channel: "Booking.com",
      type: "Rate Push Timeout (Simulated Example)",
      status: "Error",
      message:
        "Simulated error example: Booking.com rate endpoint returned 503. Retry queued.",
    });
    toast({
      title: "Simulated Sync Error Logged",
      description: "Added example sync error to the outbound log.",
      type: "error",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">
              Channel Manager
            </h1>
            <StatusChip status="Simulated" />
          </div>
          <p className="text-sm text-slate-500">
            Simulated Sync — all Booking.com and Agoda connections run locally
            with no external API calls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleSimulateError}>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Log Error Example
          </Button>
          <Button onClick={handleSimulateAgoda}>
            <Zap className="h-4 w-4" />
            Simulate Agoda Booking
          </Button>
        </div>
      </div>

      {/* Clear Simulated Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-900">
        <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <div>
          <span className="font-semibold">Simulated Sync Mode:</span> Clicking
          &ldquo;Simulate Agoda Booking&rdquo; injects fixed external reference{" "}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono">
            AGD-DEMO-001
          </code>{" "}
          (Islamabad Standard, 1 night from 10 Dec 2026), allocates a free room,
          and pushes a simulated availability update to Booking.com. Re-sending
          the same reference is idempotent.
        </div>
      </div>

      {lastResultMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-[#0F1F3D]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E9AA7]" />
          <span>{lastResultMsg}</span>
        </div>
      )}

      {/* Channel Cards + Animated Flow Diagram */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-slate-900">
              Agoda
            </span>
            <StatusChip status="Simulated" />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Inbound reservations & inventory sync (Simulated)
          </p>
          <div className="mt-4 text-xs text-slate-600">
            Mapped Room Types: <span className="font-semibold">2</span>
          </div>
        </div>

        {/* Animated Sync Flow */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#0F1F3D] p-5 text-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            Simulated Sync Flow
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-md bg-white/10 px-2.5 py-1.5">Agoda</span>
            <ArrowRight className="h-4 w-4 animate-pulse text-[#0E9AA7]" />
            <span className="rounded-md bg-[#0E9AA7] px-3 py-1.5">PMS</span>
            <ArrowRight className="h-4 w-4 animate-pulse text-[#0E9AA7]" />
            <span className="rounded-md bg-white/10 px-2.5 py-1.5">
              Booking.com
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>Idempotent inventory sync</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-slate-900">
              Booking.com
            </span>
            <StatusChip status="Simulated" />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Outbound availability & rate push (Simulated)
          </p>
          <div className="mt-4 text-xs text-slate-600">
            Mapped Room Types: <span className="font-semibold">2</span>
          </div>
        </div>
      </div>

      {/* Sync Error Alert Example */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <span className="font-semibold">Sync Alert Example (Simulated):</span>{" "}
          If a channel webhook arrives when 0 rooms are free for that room type,
          Paramount PMS rejects overbooking and logs an{" "}
          <span className="font-semibold">Error</span> event below.
        </div>
      </div>

      {/* Availability Grid by Room Type */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Live Availability Grid by Room Type (Simulated Channel Inventory)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-3 py-2.5 font-semibold">Property / Type</th>
                <th className="px-3 py-2.5 font-semibold">Base Rate</th>
                {dates.map((d) => (
                  <th key={d} className="px-3 py-2.5 text-center font-semibold">
                    {formatDateShort(d)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roomTypes.map((rt) => {
                const prop = properties.find((p) => p.id === rt.propertyId);
                return (
                  <tr key={rt.id}>
                    <td className="px-3 py-3 font-medium text-slate-900">
                      {prop?.city} — {rt.name}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {formatPKR(rt.baseRate)}
                    </td>
                    {dates.map((d) => {
                      const avail = countAvailableByRoomType(
                        rooms,
                        reservations,
                        rt.propertyId,
                        rt.id,
                        d,
                        addDaysToDate(d, 1)
                      );
                      return (
                        <td key={d} className="px-3 py-3 text-center">
                          <span
                            className={`inline-flex h-6 w-7 items-center justify-center rounded font-semibold ${
                              avail === 0
                                ? "bg-rose-100 text-rose-700"
                                : "bg-teal-50 text-[#0E9AA7]"
                            }`}
                          >
                            {avail}
                          </span>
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

      {/* Room Mapping Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Room Type Mapping (Simulated)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <th className="px-3 py-2.5">PMS Property</th>
                <th className="px-3 py-2.5">PMS Room Type</th>
                <th className="px-3 py-2.5">Agoda ID (Simulated)</th>
                <th className="px-3 py-2.5">Booking.com ID (Simulated)</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roomTypes.map((rt) => {
                const prop = properties.find((p) => p.id === rt.propertyId);
                return (
                  <tr key={rt.id}>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {prop?.name}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{rt.name}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-500">
                      AGD-{prop?.code}-{rt.name.toUpperCase()}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-slate-500">
                      BDC-{prop?.code}-{rt.name.toUpperCase()}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusChip status="Simulated" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inbound Reservations & Outbound Log */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Inbound Channel Reservations
          </h2>
          {inboundChannelReservations.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No channel reservations yet. Click &ldquo;Simulate Agoda
              Booking&rdquo; above to test.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {inboundChannelReservations.map((r) => {
                const g = guests.find((x) => x.id === r.guestId);
                const rm = rooms.find((x) => x.id === r.roomId);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <Link
                        href={`/reservations/${r.id}`}
                        className="font-semibold text-[#0E9AA7] hover:underline"
                      >
                        {r.ref} ({r.externalRef})
                      </Link>
                      <div className="text-slate-500">
                        {g?.name} • Room {rm?.number} •{" "}
                        {formatDateDisplay(r.checkIn)}
                      </div>
                    </div>
                    <StatusChip status={r.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Channel Sync Event Log (Simulated)
          </h2>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
            {channelEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    [{ev.direction.toUpperCase()}] {ev.channel} — {ev.type}
                  </span>
                  <StatusChip status={ev.status} />
                </div>
                <p className="mt-1 text-slate-600">{ev.message}</p>
                <div className="mt-1 text-[11px] text-slate-400">
                  {formatDateTimeDisplay(ev.at)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
