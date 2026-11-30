"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import { calculateStayPricing } from "@/lib/domain/pricing";
import { calculateTaxAndTotal } from "@/lib/domain/tax";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export interface SelectedStayOffer {
  propertyId: string;
  propertyCity: string;
  propertyName: string;
  roomTypeId: string;
  roomTypeName: string;
  roomId: string;
  roomNumber: string;
  nightlyRate: number;
  checkIn: string;
  checkOut: string;
}

export function DirectBookingModal({
  offer,
  onClose,
}: {
  offer: SelectedStayOffer | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const taxSettings = usePmsStore((s) => s.taxSettings);
  const currentUser = usePmsStore((s) => s.currentUser);
  const createBooking = usePmsStore((s) => s.createBooking);

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestNotes, setGuestNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    ref: string;
    total: number;
    guestName: string;
  } | null>(null);

  if (!offer) return null;

  const pricing = calculateStayPricing({
    baseRate: offer.nightlyRate,
    overrides: [],
    propertyId: offer.propertyId,
    roomTypeId: offer.roomTypeId,
    checkIn: offer.checkIn,
    checkOut: offer.checkOut,
    customNightlyRate: offer.nightlyRate,
  });
  const tax = calculateTaxAndTotal(pricing.roomSubtotal, taxSettings);

  const handleClose = () => {
    setConfirmed(null);
    setError(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res = createBooking({
      guestName,
      guestPhone,
      guestEmail,
      propertyId: offer.propertyId,
      roomId: offer.roomId,
      checkIn: offer.checkIn,
      checkOut: offer.checkOut,
      nightlyRate: offer.nightlyRate,
      source: "Direct",
      notes: guestNotes || "Booked via Paramount Direct Website",
    });

    if (!res.ok || !res.data) {
      setError(res.message);
      return;
    }

    setConfirmed({
      ref: res.data.ref,
      total: tax.total,
      guestName,
    });
    setGuestName("");
    setGuestPhone("");
    setGuestEmail("");
    setGuestNotes("");
    toast({
      title: `Booking ${res.data.ref} Confirmed`,
      description: "Live in Paramount PMS Room Calendar & Front Desk.",
      type: "success",
    });
  };

  return (
    <Modal
      open={Boolean(offer)}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      title={
        confirmed
          ? "Booking Confirmed!"
          : `Book ${offer.roomTypeName} — ${offer.propertyCity}`
      }
      description={
        confirmed
          ? "Your reservation is now live in Paramount PMS."
          : `${formatDateDisplay(offer.checkIn)} → ${formatDateDisplay(offer.checkOut)} • Unit ${offer.roomNumber}`
      }
    >
      {confirmed ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Reference: {confirmed.ref}
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div>Property: {offer.propertyName}</div>
              <div>
                Unit: {offer.roomNumber} ({offer.roomTypeName})
              </div>
              <div>Guest: {confirmed.guestName}</div>
              <div>
                Total (incl. {taxSettings.name}):{" "}
                <span className="font-semibold">
                  {formatPKR(confirmed.total)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={handleClose}>
              Done
            </Button>
            <Link href={currentUser ? "/calendar" : "/login"}>
              <Button>
                Open Staff PMS
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">
                {pricing.nights} night(s) ×{" "}
                {formatPKR(pricing.effectiveNightlyRate)}
              </span>
              <span className="font-medium text-slate-900">
                {formatPKR(pricing.roomSubtotal)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-slate-600">
              <span>
                {taxSettings.name} ({taxSettings.rate}%{" "}
                {taxSettings.inclusive ? "incl." : "excl."})
              </span>
              <span>{formatPKR(tax.taxAmount)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
              <span>Total Payable</span>
              <span className="text-[#0E9AA7]">{formatPKR(tax.total)}</span>
            </div>
          </div>

          <Input
            label="Full Name *"
            placeholder="e.g. Omar Farooq"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone *"
              placeholder="+92-300-0000000"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="guest@example.com"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
            />
          </div>
          <Input
            label="Special Requests (optional)"
            placeholder="Early check-in, airport transfer..."
            value={guestNotes}
            onChange={(e) => setGuestNotes(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Confirm Direct Booking</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
