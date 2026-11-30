"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BedDouble,
  CalendarCheck,
  CreditCard,
  DoorOpen,
  TrendingUp,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { isRoomAvailable } from "@/lib/domain/availability";
import { addDaysToDate } from "@/lib/format";
import { StatusChip } from "@/components/ui/status-chip";

const SOURCE_COLORS = ["#0E9AA7", "#0F1F3D", "#64748B", "#F59E0B"];

export default function DashboardPage() {
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const reservations = usePmsStore((s) => s.reservations);
  const folios = usePmsStore((s) => s.folios);
  const guests = usePmsStore((s) => s.guests);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);

  const metrics = useMemo(() => {
    const filterProp = (pid: string) =>
      selectedPropertyId === "ALL" || pid === selectedPropertyId;

    const scopedRooms = rooms.filter((r) => filterProp(r.propertyId));
    const scopedRes = reservations.filter((r) => filterProp(r.propertyId));
    const scopedResIds = new Set(scopedRes.map((r) => r.id));
    const scopedFolios = folios.filter((f) => scopedResIds.has(f.reservationId));

    const arrivals = scopedRes.filter(
      (r) => r.checkIn === selectedStartDate && r.status === "Confirmed"
    );
    const departures = scopedRes.filter(
      (r) => r.checkOut === selectedStartDate && r.status === "CheckedIn"
    );
    const inHouse = scopedRes.filter((r) => r.status === "CheckedIn");

    const nextDay = addDaysToDate(selectedStartDate, 1);
    const availableRooms = scopedRooms.filter(
      (rm) => isRoomAvailable(rm, scopedRes, selectedStartDate, nextDay).available
    );

    const occupiedCount = scopedRooms.length - availableRooms.length;
    const occupancyPct =
      scopedRooms.length > 0
        ? Math.round((occupiedCount / scopedRooms.length) * 100)
        : 0;

    let totalRevenue = 0;
    let outstandingBalance = 0;
    for (const f of scopedFolios) {
      const r = scopedRes.find((x) => x.id === f.reservationId);
      if (r && (r.status === "Cancelled" || r.status === "NoShow")) continue;
      const t = calculateFolioTotals(f);
      totalRevenue += t.total;
      outstandingBalance += t.balance;
    }

    const byProperty = properties.map((p) => {
      const pRooms = rooms.filter((r) => r.propertyId === p.id);
      const pRes = reservations.filter((r) => r.propertyId === p.id);
      const pAvail = pRooms.filter(
        (rm) => isRoomAvailable(rm, pRes, selectedStartDate, nextDay).available
      ).length;
      const pOcc =
        pRooms.length > 0
          ? Math.round(((pRooms.length - pAvail) / pRooms.length) * 100)
          : 0;
      const pResIds = new Set(pRes.map((r) => r.id));
      const pRev = folios
        .filter((f) => pResIds.has(f.reservationId))
        .reduce((sum, f) => {
          const r = pRes.find((x) => x.id === f.reservationId);
          if (r && (r.status === "Cancelled" || r.status === "NoShow"))
            return sum;
          return sum + calculateFolioTotals(f).total;
        }, 0);

      return {
        name: p.city,
        occupancy: pOcc,
        revenue: pRev,
        rooms: pRooms.length,
        available: pAvail,
      };
    });

    const sourceMap = new Map<string, number>();
    for (const r of scopedRes) {
      if (r.status === "Cancelled" || r.status === "NoShow") continue;
      const label =
        r.source === "BookingCom"
          ? "Booking.com"
          : r.source === "WalkIn"
            ? "Walk-in"
            : r.source;
      sourceMap.set(label, (sourceMap.get(label) ?? 0) + 1);
    }
    const sourceData = Array.from(sourceMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    return {
      arrivals,
      departures,
      inHouse,
      availableCount: availableRooms.length,
      totalRooms: scopedRooms.length,
      occupancyPct,
      totalRevenue,
      outstandingBalance,
      byProperty,
      sourceData,
    };
  }, [
    properties,
    rooms,
    reservations,
    folios,
    selectedPropertyId,
    selectedStartDate,
  ]);

  const activePropLabel =
    selectedPropertyId === "ALL"
      ? "All Properties (Karachi & Islamabad)"
      : properties.find((p) => p.id === selectedPropertyId)?.name ?? "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Operations Dashboard
        </h1>
        <p className="text-sm text-slate-500">
          {activePropLabel} • Focus date: {formatDateDisplay(selectedStartDate)}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Arrivals</span>
            <CalendarCheck className="h-4 w-4 text-[#0E9AA7]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {metrics.arrivals.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Confirmed for {formatDateDisplay(selectedStartDate)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Departures / In-house</span>
            <DoorOpen className="h-4 w-4 text-[#0E9AA7]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {metrics.departures.length} / {metrics.inHouse.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Due out / Currently checked in
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Available / Occupancy</span>
            <BedDouble className="h-4 w-4 text-[#0E9AA7]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {metrics.availableCount}/{metrics.totalRooms}{" "}
            <span className="text-sm font-medium text-[#0E9AA7]">
              ({metrics.occupancyPct}%)
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Free rooms on {formatDateDisplay(selectedStartDate)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Revenue</span>
            <TrendingUp className="h-4 w-4 text-[#0E9AA7]" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {formatPKR(metrics.totalRevenue)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Active & checked-out folios
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Outstanding Balance</span>
            <CreditCard className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {formatPKR(metrics.outstandingBalance)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Uncollected folio balances
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Revenue by Property (PKR)
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.byProperty}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatPKR(Number(value ?? 0))}
                />
                <Bar dataKey="revenue" fill="#0E9AA7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Bookings by Source
          </h2>
          {metrics.sourceData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-400">
              No active bookings yet.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.sourceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    label={({ name, value }) => `${name} (${value})`}
                  >
                    {metrics.sourceData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Reservations */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Reservations
          </h2>
          <Link
            href="/reservations"
            className="text-xs font-medium text-[#0E9AA7] hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="mt-3 divide-y divide-slate-100 text-sm">
          {reservations.slice(0, 5).map((r) => {
            const g = guests.find((x) => x.id === r.guestId);
            const p = properties.find((x) => x.id === r.propertyId);
            const rm = rooms.find((x) => x.id === r.roomId);
            return (
              <div
                key={r.id}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <Link
                    href={`/reservations/${r.id}`}
                    className="font-semibold text-slate-900 hover:text-[#0E9AA7]"
                  >
                    {r.ref} — {g?.name}
                  </Link>
                  <div className="text-xs text-slate-500">
                    {p?.city} Room {rm?.number} • {formatDateDisplay(r.checkIn)}{" "}
                    → {formatDateDisplay(r.checkOut)}
                  </div>
                </div>
                <StatusChip status={r.status} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
