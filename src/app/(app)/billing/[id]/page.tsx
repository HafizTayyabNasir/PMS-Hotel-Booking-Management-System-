"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LogOut,
  Plus,
  Printer,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import {
  formatDateDisplay,
  formatDateTimeDisplay,
  formatPKR,
} from "@/lib/format";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { PaymentMethodValues, type PaymentMethod } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusChip } from "@/components/ui/status-chip";
import { useToast } from "@/components/ui/toast";

export default function BillingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const folios = usePmsStore((s) => s.folios);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const rooms = usePmsStore((s) => s.rooms);
  const properties = usePmsStore((s) => s.properties);

  const recordPayment = usePmsStore((s) => s.recordPayment);
  const addFolioCharge = usePmsStore((s) => s.addFolioCharge);
  const checkOutReservation = usePmsStore((s) => s.checkOutReservation);

  const folio = folios.find((f) => f.id === params.id);
  const reservation = reservations.find((r) => r.id === folio?.reservationId);
  const guest = guests.find((g) => g.id === reservation?.guestId);
  const room = rooms.find((rm) => rm.id === reservation?.roomId);
  const property = properties.find((p) => p.id === reservation?.propertyId);

  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Cash");
  const [chargeDesc, setChargeDesc] = useState("");
  const [chargeAmount, setChargeAmount] = useState("");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  if (!folio || !reservation) {
    return (
      <div className="space-y-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push("/billing")}
        >
          <ArrowLeft className="h-4 w-4" />
          All Folios
        </Button>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Folio not found.
        </div>
      </div>
    );
  }

  const totals = calculateFolioTotals(folio);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    const result = recordPayment(folio.id, Number(payAmount), payMethod);
    if (!result.ok) {
      setErrorBanner(result.message);
      return;
    }
    setPayAmount("");
    toast({
      title: "Payment Recorded",
      description: result.message,
      type: "success",
    });
  };

  const handleAddCharge = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    const result = addFolioCharge(
      folio.id,
      chargeDesc,
      Number(chargeAmount),
      "Service"
    );
    if (!result.ok) {
      setErrorBanner(result.message);
      return;
    }
    setChargeDesc("");
    setChargeAmount("");
    toast({
      title: "Charge Added",
      description: result.message,
      type: "success",
    });
  };

  const handleCheckOut = () => {
    setErrorBanner(null);
    const result = checkOutReservation(reservation.id);
    if (!result.ok) {
      setErrorBanner(result.message);
      toast({
        title: "Check-out blocked",
        description: result.message,
        type: "error",
      });
      return;
    }
    toast({
      title: "Checked Out",
      description: result.message,
      type: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push(`/reservations/${reservation.id}`)}
          >
            <ArrowLeft className="h-4 w-4" />
            Reservation
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-slate-900">
                Folio — {reservation.ref}
              </h1>
              <StatusChip status={reservation.status} />
              {folio.invoiceNo && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {folio.invoiceNo}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {guest?.name} • {property?.city} Room {room?.number} •{" "}
              {formatDateDisplay(reservation.checkIn)} to{" "}
              {formatDateDisplay(reservation.checkOut)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/billing/${folio.id}/invoice`}>
            <Button variant="secondary">
              <Printer className="h-4 w-4" />
              View / Print Invoice
            </Button>
          </Link>
          {reservation.status === "CheckedIn" && (
            <Button onClick={handleCheckOut}>
              <LogOut className="h-4 w-4" />
              Check Out
            </Button>
          )}
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Subtotal</div>
          <div className="mt-1 text-lg font-semibold text-slate-900">
            {formatPKR(totals.subtotal)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">
            {folio.taxSnapshot.name} ({folio.taxSnapshot.rate}%{" "}
            {folio.taxSnapshot.inclusive ? "incl." : "excl."})
          </div>
          <div className="mt-1 text-lg font-semibold text-slate-900">
            {formatPKR(totals.taxAmount)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Paid</div>
          <div className="mt-1 text-lg font-semibold text-emerald-700">
            {formatPKR(totals.paid)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Balance Due</div>
          <div
            className={`mt-1 text-lg font-semibold ${
              totals.balance === 0 ? "text-emerald-700" : "text-[#0E9AA7]"
            }`}
          >
            {formatPKR(totals.balance)}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Charges */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Charges & Tax Snapshot
            </h2>
            <span className="text-xs text-slate-400">
              Tax locked at booking
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {folio.charges.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-medium text-slate-800">
                    {c.description}
                  </div>
                  <div className="text-xs text-slate-400">{c.category}</div>
                </div>
                <div className="font-medium text-slate-900">
                  {formatPKR(c.amount)}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between py-2.5 text-slate-600">
              <span>
                {folio.taxSnapshot.name} ({folio.taxSnapshot.rate}%{" "}
                {folio.taxSnapshot.inclusive ? "inclusive" : "exclusive"})
              </span>
              <span>{formatPKR(totals.taxAmount)}</span>
            </div>
            {totals.serviceCharge > 0 && (
              <div className="flex items-center justify-between py-2.5 text-slate-600">
                <span>
                  Service Charge ({folio.taxSnapshot.serviceChargeRate}%)
                </span>
                <span>{formatPKR(totals.serviceCharge)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3 font-semibold text-slate-900">
              <span>Grand Total</span>
              <span>{formatPKR(totals.total)}</span>
            </div>
          </div>

          {!folio.invoiceNo && (
            <form
              onSubmit={handleAddCharge}
              className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4"
            >
              <div className="flex-1">
                <Input
                  label="Add Service Charge"
                  placeholder="e.g. Airport transfer"
                  value={chargeDesc}
                  onChange={(e) => setChargeDesc(e.target.value)}
                />
              </div>
              <div className="w-32">
                <Input
                  label="Amount (PKR)"
                  type="number"
                  min={1}
                  placeholder="1500"
                  value={chargeAmount}
                  onChange={(e) => setChargeAmount(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" size="md">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </form>
          )}
        </div>

        {/* Payments */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Payments</h2>
            {totals.balance === 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Settled
              </span>
            )}
          </div>

          {folio.payments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              No payments recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {folio.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <div className="font-medium text-slate-800">{p.method}</div>
                    <div className="text-xs text-slate-400">
                      {formatDateTimeDisplay(p.at)}
                    </div>
                  </div>
                  <div className="font-semibold text-emerald-700">
                    {formatPKR(p.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handlePayment}
            className="space-y-3 border-t border-slate-100 pt-4"
          >
            <div className="text-xs font-semibold text-slate-700">
              Record Payment
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Amount (PKR)"
                type="number"
                min={1}
                placeholder={String(Math.max(0, totals.balance))}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
              />
              <Select
                label="Method"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                options={PaymentMethodValues.map((m) => ({
                  value: m,
                  label: m === "BankTransfer" ? "Bank Transfer" : m,
                }))}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              {totals.balance > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAmount(String(totals.balance))}
                  className="text-xs font-medium text-[#0E9AA7] hover:underline cursor-pointer"
                >
                  Fill remaining balance ({formatPKR(totals.balance)})
                </button>
              )}
              <Button type="submit" className="ml-auto">
                Record Payment
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
