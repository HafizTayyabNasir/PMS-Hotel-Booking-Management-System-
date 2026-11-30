"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

export default function GuestsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const guests = usePmsStore((s) => s.guests);
  const reservations = usePmsStore((s) => s.reservations);
  const upsertGuest = usePmsStore((s) => s.upsertGuest);

  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [idDoc, setIdDoc] = useState("");
  const [vip, setVip] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        (g.email?.toLowerCase().includes(q) ?? false)
    );
  }, [guests, query]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertGuest({
      name,
      phone,
      email: email || undefined,
      idDoc: idDoc || undefined,
      vip,
      notes: "",
    });
    if (!res.ok) {
      toast({ title: "Error", description: res.message, type: "error" });
      return;
    }
    setAddOpen(false);
    setName("");
    setPhone("");
    setEmail("");
    setIdDoc("");
    setVip(false);
    toast({ title: "Guest Added", description: res.message, type: "success" });
  };

  type Row = (typeof guests)[number];
  const columns: Column<Row>[] = [
    {
      key: "name",
      header: "Guest Name",
      render: (g) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">{g.name}</span>
          {g.vip && <StatusChip status="VIP" />}
        </div>
      ),
    },
    { key: "phone", header: "Phone (Dummy)", render: (g) => g.phone },
    { key: "email", header: "Email", render: (g) => g.email ?? "—" },
    { key: "idDoc", header: "ID Doc (Dummy)", render: (g) => g.idDoc ?? "—" },
    {
      key: "stays",
      header: "Stays",
      render: (g) =>
        reservations.filter((r) => r.guestId === g.id).length,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Guests</h1>
          <p className="text-sm text-slate-500">
            Guest directory with dummy contact & ID values and stay history.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Guest
        </Button>
      </div>

      <div className="max-w-sm">
        <Input
          placeholder="Search guest name, phone, email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(g) => g.id}
        onRowClick={(g) => router.push(`/guests/${g.id}`)}
        emptyState={
          <EmptyState
            icon={Users}
            title="No guests found"
            description="Try a different search term or add a new guest."
          />
        }
      />

      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Demo Guest"
        description="Use dummy phone and ID values only."
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <Input
            label="Full Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Phone (Dummy) *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92-300-0000000"
            required
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="ID Document (Dummy)"
            value={idDoc}
            onChange={(e) => setIdDoc(e.target.value)}
            placeholder="DEMO-ID-1004"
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
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Guest</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
