"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ListChecks, Plus } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import {
  ReservationSourceValues,
  ReservationStatusValues,
} from "@/lib/types";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusChip } from "@/components/ui/status-chip";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ReservationsPage() {
  const router = useRouter();
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const guests = usePmsStore((s) => s.guests);
  const reservations = usePmsStore((s) => s.reservations);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const openNewBookingDrawer = usePmsStore((s) => s.openNewBookingDrawer);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reservations.filter((r) => {
      if (
        selectedPropertyId !== "ALL" &&
        r.propertyId !== selectedPropertyId
      ) {
        return false;
      }
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (sourceFilter !== "ALL" && r.source !== sourceFilter) return false;
      if (q) {
        const g = guests.find((x) => x.id === r.guestId);
        const rm = rooms.find((x) => x.id === r.roomId);
        const match =
          r.ref.toLowerCase().includes(q) ||
          (g?.name.toLowerCase().includes(q) ?? false) ||
          (rm?.number.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [
    reservations,
    selectedPropertyId,
    statusFilter,
    sourceFilter,
    query,
    guests,
    rooms,
  ]);

  type Row = (typeof reservations)[number];

  const columns: Column<Row>[] = [
    {
      key: "ref",
      header: "Reference",
      render: (r) => (
        <span className="font-semibold text-[#0E9AA7]">{r.ref}</span>
      ),
    },
    {
      key: "guest",
      header: "Guest",
      render: (r) => guests.find((g) => g.id === r.guestId)?.name ?? "Guest",
    },
    {
      key: "property",
      header: "Property / Room",
      render: (r) => {
        const p = properties.find((x) => x.id === r.propertyId);
        const rm = rooms.find((x) => x.id === r.roomId);
        return `${p?.code ?? ""} • Room ${rm?.number ?? ""}`;
      },
    },
    {
      key: "dates",
      header: "Stay Dates",
      render: (r) =>
        `${formatDateDisplay(r.checkIn)} → ${formatDateDisplay(r.checkOut)}`,
    },
    {
      key: "rate",
      header: "Rate/Night",
      render: (r) => formatPKR(r.nightlyRate),
    },
    {
      key: "source",
      header: "Source",
      render: (r) => (r.source === "BookingCom" ? "Booking.com" : r.source),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusChip status={r.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Reservations</h1>
          <p className="text-sm text-slate-500">
            Search, filter, and manage all bookings across properties.
          </p>
        </div>
        <Button onClick={() => openNewBookingDrawer()}>
          <Plus className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <Input
          placeholder="Search ref, guest, or room..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "ALL", label: "All Statuses" },
            ...ReservationStatusValues.map((s) => ({ value: s, label: s })),
          ]}
        />
        <Select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          options={[
            { value: "ALL", label: "All Sources" },
            ...ReservationSourceValues.map((s) => ({ value: s, label: s })),
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => router.push(`/reservations/${r.id}`)}
        emptyState={
          <EmptyState
            icon={ListChecks}
            title="No matching reservations"
            description="Try adjusting your filters or create a new booking."
          />
        }
      />
    </div>
  );
}
