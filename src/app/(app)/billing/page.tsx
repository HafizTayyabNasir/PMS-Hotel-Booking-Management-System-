"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatPKR } from "@/lib/format";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusChip } from "@/components/ui/status-chip";
import { EmptyState } from "@/components/ui/empty-state";

export default function BillingListPage() {
  const router = useRouter();
  const folios = usePmsStore((s) => s.folios);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const properties = usePmsStore((s) => s.properties);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);

  const rows = useMemo(() => {
    return folios
      .map((f) => {
        const res = reservations.find((r) => r.id === f.reservationId);
        if (!res) return null;
        if (
          selectedPropertyId !== "ALL" &&
          res.propertyId !== selectedPropertyId
        ) {
          return null;
        }
        const guest = guests.find((g) => g.id === res.guestId);
        const prop = properties.find((p) => p.id === res.propertyId);
        const totals = calculateFolioTotals(f);
        return { folio: f, res, guest, prop, totals };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [folios, reservations, guests, properties, selectedPropertyId]);

  type Row = (typeof rows)[number];
  const columns: Column<Row>[] = [
    {
      key: "ref",
      header: "Reservation",
      render: (row) => (
        <span className="font-semibold text-[#0E9AA7]">{row.res.ref}</span>
      ),
    },
    {
      key: "invoice",
      header: "Invoice No",
      render: (row) => row.folio.invoiceNo ?? "—",
    },
    {
      key: "guest",
      header: "Guest",
      render: (row) => row.guest?.name ?? "Guest",
    },
    {
      key: "property",
      header: "Property",
      render: (row) => row.prop?.city ?? "",
    },
    {
      key: "total",
      header: "Total",
      render: (row) => formatPKR(row.totals.total),
    },
    {
      key: "paid",
      header: "Paid",
      render: (row) => formatPKR(row.totals.paid),
    },
    {
      key: "balance",
      header: "Balance",
      render: (row) => (
        <span className="font-semibold">{formatPKR(row.totals.balance)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <StatusChip status={row.totals.balance === 0 ? "Paid" : "Unpaid"} />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Billing & Folios
        </h1>
        <p className="text-sm text-slate-500">
          Manage guest folios, record payments, and view issued invoices.
        </p>
      </div>

      <DataTable
        data={rows}
        columns={columns}
        keyExtractor={(row) => row.folio.id}
        onRowClick={(row) => router.push(`/billing/${row.folio.id}`)}
        emptyState={
          <EmptyState
            icon={CreditCard}
            title="No folios found"
            description="Create a reservation to generate a guest folio."
          />
        }
      />
    </div>
  );
}
