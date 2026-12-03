"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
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
import {
  addDaysToDate,
  formatDateDisplay,
  formatDateShort,
  formatPKR,
  getDateRangeArray,
} from "@/lib/format";
import { DEMO_RANGE_DAYS } from "@/lib/store/seed";
import { calculateFolioTotals } from "@/lib/domain/folio";
import {
  isActiveBookingStatus,
  isRoomAvailable,
} from "@/lib/domain/availability";
import { StatusChip } from "@/components/ui/status-chip";

const SOURCE_COLORS = ["#0E9AA7", "#0F1F3D", "#64748B", "#F59E0B"];
const PAYMENT_COLORS = ["#0E9AA7", "#10B981", "#0F1F3D"];
const CATEGORY_BAR_COLORS = [
  "#0E9AA7",
  "#6366F1",
  "#10B981",
  "#F59E0B",
  "#0284C7",
  "#0F1F3D",
];
const CONDITION_BAR_COLORS: Record<string, string> = {
  Available: "#10B981",
  Occupied: "#0284C7",
  Clean: "#0E9AA7",
  Dirty: "#F59E0B",
  "Out of Order": "#E11D48",
};

export default function DashboardPage() {
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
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
    let totalPaid = 0;
    let outstandingBalance = 0;
    const paymentMethodMap = new Map<string, number>([
      ["Cash", 0],
      ["Card", 0],
      ["Bank Transfer", 0],
    ]);

    for (const f of scopedFolios) {
      const r = scopedRes.find((x) => x.id === f.reservationId);
      if (r && (r.status === "Cancelled" || r.status === "NoShow")) continue;
      const t = calculateFolioTotals(f);
      totalRevenue += t.total;
      totalPaid += t.paid;
      outstandingBalance += t.balance;
      for (const p of f.payments) {
        const label = p.method === "BankTransfer" ? "Bank Transfer" : p.method;
        paymentMethodMap.set(
          label,
          (paymentMethodMap.get(label) ?? 0) + p.amount
        );
      }
    }

    const paymentMethodData = Array.from(paymentMethodMap.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((x) => x.value > 0);

    // 1. Property comparison (Revenue, Collected, Outstanding)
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
      let pRev = 0;
      let pPaid = 0;
      let pBal = 0;
      for (const f of folios) {
        if (!pResIds.has(f.reservationId)) continue;
        const r = pRes.find((x) => x.id === f.reservationId);
        if (r && (r.status === "Cancelled" || r.status === "NoShow")) continue;
        const tot = calculateFolioTotals(f);
        pRev += tot.total;
        pPaid += tot.paid;
        pBal += tot.balance;
      }

      return {
        name: p.city,
        occupancy: pOcc,
        revenue: pRev,
        collected: pPaid,
        balance: pBal,
      };
    });

    // 2. 7-Day Occupancy Trend
    const dates = getDateRangeArray(selectedStartDate, DEMO_RANGE_DAYS);
    const occupancyTrend = dates.map((d) => {
      const activeUnits = scopedRes.filter(
        (r) =>
          isActiveBookingStatus(r.status) && d >= r.checkIn && d < r.checkOut
      ).length;
      const pct =
        scopedRooms.length > 0
          ? Math.round((activeUnits / scopedRooms.length) * 100)
          : 0;
      return {
        date: formatDateShort(d),
        bookedUnits: activeUnits,
        occupancyPct: pct,
      };
    });

    // 3. Bookings by Source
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

    // 4. Housekeeping / Room Condition Breakdown
    const conditionCounts = new Map<string, number>([
      ["Available", 0],
      ["Occupied", 0],
      ["Clean", 0],
      ["Dirty", 0],
      ["Out of Order", 0],
    ]);
    for (const rm of scopedRooms) {
      const label = rm.condition === "OutOfOrder" ? "Out of Order" : rm.condition;
      conditionCounts.set(label, (conditionCounts.get(label) ?? 0) + 1);
    }
    const conditionData = Array.from(conditionCounts.entries()).map(
      ([name, count]) => ({ name, count })
    );

    // 5. Revenue by Room / Flat Category
    const categoryRevMap = new Map<string, number>();
    for (const f of scopedFolios) {
      const r = scopedRes.find((x) => x.id === f.reservationId);
      if (!r || r.status === "Cancelled" || r.status === "NoShow") continue;
      const rm = rooms.find((x) => x.id === r.roomId);
      const rt = roomTypes.find((x) => x.id === rm?.roomTypeId);
      const rtName = rt?.name ?? "Other";
      const tot = calculateFolioTotals(f).total;
      categoryRevMap.set(rtName, (categoryRevMap.get(rtName) ?? 0) + tot);
    }
    const categoryRevenueData = Array.from(categoryRevMap.entries()).map(
      ([name, revenue]) => ({ name, revenue })
    );

    return {
      arrivals,
      departures,
      inHouse,
      availableCount: availableRooms.length,
      totalRooms: scopedRooms.length,
      occupancyPct,
      totalRevenue,
      totalPaid,
      outstandingBalance,
      byProperty,
      occupancyTrend,
      sourceData,
      paymentMethodData,
      conditionData,
      categoryRevenueData,
    };
  }, [
    properties,
    rooms,
    roomTypes,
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
            Free units on {formatDateDisplay(selectedStartDate)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Billed Revenue</span>
            <TrendingUp className="h-4 w-4 text-[#0E9AA7]" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {formatPKR(metrics.totalRevenue)}
          </div>
          <div className="mt-0.5 text-[11px] text-emerald-700">
            Collected: {formatPKR(metrics.totalPaid)}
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

      {/* Row 1 Charts: 7-Day Occupancy Trend + Revenue vs Collected by Property */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            7-Day Booked Units Trend
          </h2>
          <p className="text-xs text-slate-500">
            Daily occupied & confirmed units across selected property scope
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.occupancyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="bookedUnits"
                  name="Booked Units"
                  stroke="#0E9AA7"
                  fill="#0E9AA7"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Revenue, Collected & Balance by Property (PKR)
          </h2>
          <p className="text-xs text-slate-500">
            Karachi vs. Islamabad financial comparison
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.byProperty}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => formatPKR(Number(value ?? 0))}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="revenue"
                  name="Total Billed"
                  fill="#0F1F3D"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill="#0E9AA7"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="balance"
                  name="Outstanding"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Bookings by Source + Payments by Method + Room Condition */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Bookings by Source
          </h2>
          {metrics.sourceData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-400">
              No active bookings yet.
            </div>
          ) : (
            <div className="mt-3 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.sourceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={72}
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

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Payments by Method (PKR)
          </h2>
          {metrics.paymentMethodData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-400">
              No payments recorded yet.
            </div>
          ) : (
            <div className="mt-3 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.paymentMethodData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={72}
                    label={({ name }) => name}
                  >
                    {metrics.paymentMethodData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={PAYMENT_COLORS[idx % PAYMENT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatPKR(Number(value ?? 0))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Room Housekeeping Status
          </h2>
          <div className="mt-3 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.conditionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Units" radius={[4, 4, 0, 0]}>
                  {metrics.conditionData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={CONDITION_BAR_COLORS[entry.name] ?? "#0E9AA7"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3 Chart: Revenue by Room / Flat Category */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Revenue by Room & Flat Category (PKR)
        </h2>
        <div className="mt-4 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.categoryRevenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value) => formatPKR(Number(value ?? 0))}
              />
              <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
                {metrics.categoryRevenueData.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill={CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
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
          {reservations.slice(0, 6).map((r) => {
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
