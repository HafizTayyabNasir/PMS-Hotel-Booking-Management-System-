"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/ui/status-chip";
import { useToast } from "@/components/ui/toast";

export default function GuestDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const guests = usePmsStore((s) => s.guests);
  const reservations = usePmsStore((s) => s.reservations);
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const upsertGuest = usePmsStore((s) => s.upsertGuest);

  const guest = guests.find((g) => g.id === params.id);
  const [name, setName] = useState(guest?.name ?? "");
  const [phone, setPhone] = useState(guest?.phone ?? "");
  const [email, setEmail] = useState(guest?.email ?? "");
  const [idDoc, setIdDoc] = useState(guest?.idDoc ?? "");
  const [vip, setVip] = useState(guest?.vip ?? false);
  const [notes, setNotes] = useState(guest?.notes ?? "");

  if (!guest) {
    return (
      <div className="space-y-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push("/guests")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Guests
        </Button>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Guest not found.
        </div>
      </div>
    );
  }

  const stays = reservations.filter((r) => r.guestId === guest.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertGuest({
      id: guest.id,
      name,
      phone,
      email: email || undefined,
      idDoc: idDoc || undefined,
      vip,
      notes,
    });
    toast({
      title: res.ok ? "Guest Updated" : "Error",
      description: res.message,
      type: res.ok ? "success" : "error",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push("/guests")}
        >
          <ArrowLeft className="h-4 w-4" />
          Guests
        </Button>
        <h1 className="text-xl font-semibold text-slate-900">{guest.name}</h1>
        {guest.vip && <StatusChip status="VIP" />}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Guest Profile (Dummy Demo Data)
          </h2>
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Input
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Input
            label="ID Document (Dummy)"
            value={idDoc}
            onChange={(e) => setIdDoc(e.target.value)}
          />
          <Input
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={vip}
              onChange={(e) => setVip(e.target.checked)}
              className="rounded border-slate-300 text-[#0E9AA7]"
            />
            VIP Guest
          </label>
          <Button type="submit">
            <Save className="h-4 w-4" />
            Save Profile
          </Button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Stay History ({stays.length})
          </h2>
          {stays.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No stays recorded.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {stays.map((r) => {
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
                        className="font-semibold text-[#0E9AA7] hover:underline"
                      >
                        {r.ref}
                      </Link>
                      <div className="text-slate-500">
                        {p?.city} Room {rm?.number} •{" "}
                        {formatDateDisplay(r.checkIn)} →{" "}
                        {formatDateDisplay(r.checkOut)} •{" "}
                        {formatPKR(r.nightlyRate)}/night
                      </div>
                    </div>
                    <StatusChip status={r.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
