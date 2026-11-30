"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Building2, Printer } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import {
  formatDateDisplay,
  formatDateTimeDisplay,
  formatPKR,
} from "@/lib/format";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { Button } from "@/components/ui/button";

export default function InvoicePrintPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const folios = usePmsStore((s) => s.folios);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const properties = usePmsStore((s) => s.properties);

  const folio = folios.find((f) => f.id === params.id);
  const reservation = reservations.find((r) => r.id === folio?.reservationId);
  const guest = guests.find((g) => g.id === reservation?.guestId);
  const room = rooms.find((rm) => rm.id === reservation?.roomId);
  const roomType = roomTypes.find((rt) => rt.id === room?.roomTypeId);
  const property = properties.find((p) => p.id === reservation?.propertyId);

  if (!folio || !reservation) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Invoice not found.
      </div>
    );
  }

  const totals = calculateFolioTotals(folio);

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push(`/billing/${folio.id}`)}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Folio
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Invoice
        </Button>
      </div>

      <div className="print-container mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex items-start justify-between border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F1F3D] text-white">
              <Building2 className="h-5 w-5 text-[#0E9AA7]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {property?.name ?? "Paramount Hospitality Group"}
              </h1>
              <p className="text-xs text-slate-500">{property?.address}</p>
              <p className="text-xs text-slate-500">{property?.phone}</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {folio.invoiceNo ? "Tax Invoice" : "Proforma Folio"}
            </div>
            <div className="mt-1 text-base font-bold text-slate-900">
              {folio.invoiceNo ?? `DRAFT-${reservation.ref}`}
            </div>
            {folio.issuedAt && (
              <div className="text-xs text-slate-500">
                Issued: {formatDateTimeDisplay(folio.issuedAt)}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Billed To
            </div>
            <div className="mt-1 font-semibold text-slate-900">
              {guest?.name}
            </div>
            <div className="text-xs text-slate-600">{guest?.phone}</div>
            {guest?.email && (
              <div className="text-xs text-slate-600">{guest.email}</div>
            )}
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Stay Details
            </div>
            <div className="mt-1 font-medium text-slate-900">
              Ref: {reservation.ref} • Room {room?.number} ({roomType?.name})
            </div>
            <div className="text-xs text-slate-600">
              {formatDateDisplay(reservation.checkIn)} →{" "}
              {formatDateDisplay(reservation.checkOut)}
            </div>
          </div>
        </div>

        <table className="mt-8 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
              <th className="py-2.5">Description</th>
              <th className="py-2.5">Category</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {folio.charges.map((c) => (
              <tr key={c.id}>
                <td className="py-3 text-slate-800">{c.description}</td>
                <td className="py-3 text-slate-500">{c.category}</td>
                <td className="py-3 text-right font-medium text-slate-900">
                  {formatPKR(c.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-72 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatPKR(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                {folio.taxSnapshot.name} ({folio.taxSnapshot.rate}%{" "}
                {folio.taxSnapshot.inclusive ? "incl." : "excl."})
              </span>
              <span>{formatPKR(totals.taxAmount)}</span>
            </div>
            {totals.serviceCharge > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>
                  Service Charge ({folio.taxSnapshot.serviceChargeRate}%)
                </span>
                <span>{formatPKR(totals.serviceCharge)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
              <span>Total</span>
              <span>{formatPKR(totals.total)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Payments Received</span>
              <span>{formatPKR(totals.paid)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
              <span>Balance Due</span>
              <span>{formatPKR(totals.balance)}</span>
            </div>
          </div>
        </div>

        {folio.payments.length > 0 && (
          <div className="mt-8 border-t border-slate-200 pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Payment History
            </div>
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              {folio.payments.map((p) => (
                <div key={p.id} className="flex justify-between">
                  <span>
                    {p.method} — {formatDateTimeDisplay(p.at)}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatPKR(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          Paramount Hospitality Group • Demo Invoice (Sample tax applied)
        </div>
      </div>
    </div>
  );
}
