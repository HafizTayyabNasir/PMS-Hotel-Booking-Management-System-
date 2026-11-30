"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Edit3,
  LogIn,
  UserX,
  XCircle,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import { calculateNights } from "@/lib/domain/pricing";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/components/ui/toast";

export default function ReservationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const properties = usePmsStore((s) => s.properties);
  const folios = usePmsStore((s) => s.folios);

  const checkInReservation = usePmsStore((s) => s.checkInReservation);
  const cancelReservation = usePmsStore((s) => s.cancelReservation);
  const markNoShowReservation = usePmsStore((s) => s.markNoShowReservation);
  const modifyReservation = usePmsStore((s) => s.modifyReservation);

  const reservation = reservations.find((r) => r.id === params.id);
  const guest = guests.find((g) => g.id === reservation?.guestId);
  const room = rooms.find((rm) => rm.id === reservation?.roomId);
  const roomType = roomTypes.find((rt) => rt.id === room?.roomTypeId);
  const property = properties.find((p) => p.id === reservation?.propertyId);
  const folio = folios.find((f) => f.reservationId === reservation?.id);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [noShowOpen, setNoShowOpen] = useState(false);
  const [modifyOpen, setModifyOpen] = useState(false);

  const [modRoomId, setModRoomId] = useState(reservation?.roomId ?? "");
  const [modCheckIn, setModCheckIn] = useState(reservation?.checkIn ?? "");
  const [modCheckOut, setModCheckOut] = useState(reservation?.checkOut ?? "");
  const [modRate, setModRate] = useState(
    String(reservation?.nightlyRate ?? 8000)
  );
  const [modNotes, setModNotes] = useState(reservation?.notes ?? "");
  const [modError, setModError] = useState<string | null>(null);

  if (!reservation) {
    return (
      <div className="space-y-4">
        <Button variant="secondary" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Reservation not found.
        </div>
      </div>
    );
  }

  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  const folioTotals = folio ? calculateFolioTotals(folio) : null;
  const propertyRooms = rooms.filter(
    (r) => r.propertyId === reservation.propertyId
  );

  const openModify = () => {
    setModRoomId(reservation.roomId);
    setModCheckIn(reservation.checkIn);
    setModCheckOut(reservation.checkOut);
    setModRate(String(reservation.nightlyRate));
    setModNotes(reservation.notes);
    setModError(null);
    setModifyOpen(true);
  };

  const handleCheckIn = () => {
    const res = checkInReservation(reservation.id);
    toast({
      title: res.ok ? "Checked In" : "Check-in blocked",
      description: res.message,
      type: res.ok ? "success" : "error",
    });
  };

  const handleCancel = () => {
    const res = cancelReservation(reservation.id);
    toast({
      title: res.ok ? "Reservation Cancelled" : "Action failed",
      description: res.message,
      type: res.ok ? "info" : "error",
    });
  };

  const handleNoShow = () => {
    const res = markNoShowReservation(reservation.id);
    toast({
      title: res.ok ? "Marked No-show" : "Action failed",
      description: res.message,
      type: res.ok ? "info" : "error",
    });
  };

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModError(null);
    const res = modifyReservation(reservation.id, {
      roomId: modRoomId,
      checkIn: modCheckIn,
      checkOut: modCheckOut,
      nightlyRate: Number(modRate),
      notes: modNotes,
    });
    if (!res.ok) {
      setModError(res.message);
      return;
    }
    setModifyOpen(false);
    toast({
      title: "Reservation Updated",
      description: res.message,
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
            onClick={() => router.push("/calendar")}
          >
            <ArrowLeft className="h-4 w-4" />
            Calendar
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-slate-900">
                {reservation.ref}
              </h1>
              <StatusChip status={reservation.status} />
            </div>
            <p className="text-xs text-slate-500">
              {property?.name} • Source: {reservation.source}
              {reservation.externalRef ? ` (${reservation.externalRef})` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {reservation.status === "Confirmed" && (
            <>
              <Button onClick={handleCheckIn}>
                <LogIn className="h-4 w-4" />
                Check In
              </Button>
              <Button variant="secondary" onClick={openModify}>
                <Edit3 className="h-4 w-4" />
                Modify
              </Button>
              <Button variant="secondary" onClick={() => setNoShowOpen(true)}>
                <UserX className="h-4 w-4" />
                No-show
              </Button>
              <Button variant="danger" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />
                Cancel
              </Button>
            </>
          )}

          {reservation.status === "CheckedIn" && (
            <Button variant="secondary" onClick={openModify}>
              <Edit3 className="h-4 w-4" />
              Modify
            </Button>
          )}

          {folio && (
            <Link href={`/billing/${folio.id}`}>
              <Button variant="navy">
                <CreditCard className="h-4 w-4" />
                Open Billing
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Guest
          </div>
          <div className="mt-2 text-base font-semibold text-slate-900">
            {guest?.name ?? "Unknown Guest"}
          </div>
          <div className="mt-1 text-sm text-slate-600">{guest?.phone}</div>
          {guest?.email && (
            <div className="text-xs text-slate-500">{guest.email}</div>
          )}
          {guest && (
            <Link
              href={`/guests/${guest.id}`}
              className="mt-3 inline-block text-xs font-medium text-[#0E9AA7] hover:underline"
            >
              View guest profile →
            </Link>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Stay & Room
          </div>
          <div className="mt-2 flex items-center gap-2 text-base font-semibold text-slate-900">
            <Calendar className="h-4 w-4 text-[#0E9AA7]" />
            <span>
              Room {room?.number} ({roomType?.name})
            </span>
          </div>
          <div className="mt-1.5 text-sm text-slate-600">
            {formatDateDisplay(reservation.checkIn)} →{" "}
            {formatDateDisplay(reservation.checkOut)} ({nights} night
            {nights === 1 ? "" : "s"})
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Rate: {formatPKR(reservation.nightlyRate)} / night
          </div>
          {room && (
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xs text-slate-500">Room condition:</span>
              <StatusChip status={room.condition} />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Folio Summary
          </div>
          {folioTotals ? (
            <div className="mt-2 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total (incl. tax)</span>
                <span className="font-semibold text-slate-900">
                  {formatPKR(folioTotals.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Paid</span>
                <span className="font-medium text-emerald-700">
                  {formatPKR(folioTotals.paid)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <span className="font-medium text-slate-700">Balance</span>
                <span className="font-semibold text-[#0E9AA7]">
                  {formatPKR(folioTotals.balance)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-2 text-sm text-slate-500">No folio found.</div>
          )}
        </div>
      </div>

      {reservation.notes && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Reservation Notes
          </div>
          <p className="mt-1.5 text-sm text-slate-700">{reservation.notes}</p>
        </div>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title={`Cancel ${reservation.ref}?`}
        description="This will cancel the reservation and free the room for these dates."
        confirmLabel="Cancel Reservation"
        variant="danger"
        onConfirm={handleCancel}
      />

      <ConfirmDialog
        open={noShowOpen}
        onOpenChange={setNoShowOpen}
        title={`Mark ${reservation.ref} as No-show?`}
        description="This will mark the guest as No-show and free the room for these dates."
        confirmLabel="Mark No-show"
        variant="danger"
        onConfirm={handleNoShow}
      />

      <Modal
        open={modifyOpen}
        onOpenChange={setModifyOpen}
        title={`Modify ${reservation.ref}`}
        description="Overlap and room availability checks will re-run on save."
      >
        <form onSubmit={handleModifySubmit} className="space-y-4">
          {modError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {modError}
            </div>
          )}
          <Select
            label="Room"
            value={modRoomId}
            onChange={(e) => setModRoomId(e.target.value)}
            options={propertyRooms.map((r) => ({
              value: r.id,
              label: `Room ${r.number} (${r.condition})`,
            }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <DatePicker
              label="Check-in"
              value={modCheckIn}
              onChange={(e) => setModCheckIn(e.target.value)}
            />
            <DatePicker
              label="Check-out"
              value={modCheckOut}
              onChange={(e) => setModCheckOut(e.target.value)}
            />
          </div>
          <Input
            label="Nightly Rate (PKR)"
            type="number"
            value={modRate}
            onChange={(e) => setModRate(e.target.value)}
          />
          <Input
            label="Notes"
            value={modNotes}
            onChange={(e) => setModNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModifyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
