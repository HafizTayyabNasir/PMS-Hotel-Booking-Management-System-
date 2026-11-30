"use client";

import React from "react";
import Link from "next/link";
import { DoorOpen, LogIn, CreditCard } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay } from "@/lib/format";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

export default function FrontDeskPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const guests = usePmsStore((s) => s.guests);
  const reservations = usePmsStore((s) => s.reservations);
  const folios = usePmsStore((s) => s.folios);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);
  const checkInReservation = usePmsStore((s) => s.checkInReservation);

  const activeProp =
    properties.find((p) => p.id === selectedPropertyId) ?? properties[0];

  const scoped = reservations.filter((r) => r.propertyId === activeProp?.id);
  const arrivals = scoped.filter((r) => r.status === "Confirmed");
  const inHouse = scoped.filter((r) => r.status === "CheckedIn");
  const departures = scoped.filter(
    (r) => r.status === "CheckedIn" && r.checkOut <= selectedStartDate
  );

  const handleCheckIn = (id: string) => {
    const res = checkInReservation(id);
    toast({
      title: res.ok ? "Checked In" : "Check-in blocked",
      description: res.message,
      type: res.ok ? "success" : "error",
    });
  };

  const renderList = (
    list: typeof reservations,
    mode: "arrivals" | "inhouse" | "departures"
  ) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={DoorOpen}
          title={`No ${mode} right now`}
          description={`Nothing pending for ${activeProp?.city} on ${formatDateDisplay(selectedStartDate)}.`}
        />
      );
    }

    return (
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {list.map((r) => {
          const g = guests.find((x) => x.id === r.guestId);
          const rm = rooms.find((x) => x.id === r.roomId);
          const folio = folios.find((f) => f.reservationId === r.id);
          return (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/reservations/${r.id}`}
                    className="font-semibold text-slate-900 hover:text-[#0E9AA7]"
                  >
                    {r.ref} — {g?.name}
                  </Link>
                  <StatusChip status={r.status} />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Room {rm?.number} • {formatDateDisplay(r.checkIn)} →{" "}
                  {formatDateDisplay(r.checkOut)}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {mode === "arrivals" && (
                  <Button size="sm" onClick={() => handleCheckIn(r.id)}>
                    <LogIn className="h-3.5 w-3.5" />
                    Check In
                  </Button>
                )}
                {folio && (
                  <Link href={`/billing/${folio.id}`}>
                    <Button variant="secondary" size="sm">
                      <CreditCard className="h-3.5 w-3.5" />
                      {mode === "departures" ? "Settle & Check Out" : "Folio"}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Front Desk — {activeProp?.name}
        </h1>
        <p className="text-sm text-slate-500">
          One-click check-ins, in-house stays, and departures.
        </p>
      </div>

      <Tabs defaultValue="arrivals">
        <TabsList>
          <TabsTrigger value="arrivals">
            Arrivals ({arrivals.length})
          </TabsTrigger>
          <TabsTrigger value="inhouse">In-house ({inHouse.length})</TabsTrigger>
          <TabsTrigger value="departures">
            Departures ({departures.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="arrivals">
          {renderList(arrivals, "arrivals")}
        </TabsContent>
        <TabsContent value="inhouse">
          {renderList(inHouse, "inhouse")}
        </TabsContent>
        <TabsContent value="departures">
          {renderList(departures, "departures")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
