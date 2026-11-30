"use client";

import React, { useState } from "react";
import { Wrench } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import type { RoomCondition } from "@/lib/types";
import { StatusChip } from "@/components/ui/status-chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

const HOUSEKEEPING_ACTIONS: { label: string; condition: RoomCondition }[] = [
  { label: "Mark Clean", condition: "Clean" },
  { label: "Mark Available", condition: "Available" },
  { label: "Mark Dirty", condition: "Dirty" },
  { label: "Out of Order", condition: "OutOfOrder" },
];

export default function HousekeepingPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const updateRoomCondition = usePmsStore((s) => s.updateRoomCondition);

  const activeProp =
    properties.find((p) => p.id === selectedPropertyId) ?? properties[0];
  const propRooms = rooms.filter((r) => r.propertyId === activeProp?.id);

  const [notes, setNotes] = useState<Record<string, string>>({});

  const handleUpdate = (roomId: string, condition: RoomCondition) => {
    const note = notes[roomId];
    const res = updateRoomCondition(roomId, condition, note);
    toast({
      title: "Room Status Updated",
      description: res.message,
      type: res.ok ? "success" : "error",
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Housekeeping Board — {activeProp?.name}
        </h1>
        <p className="text-sm text-slate-500">
          Update room condition (Dirty, Clean, Available, Out of Order) and
          maintenance notes. Out of Order removes a room from calendar
          availability.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {propRooms.map((room) => {
          const rt = roomTypes.find((t) => t.id === room.roomTypeId);
          const currentNote =
            notes[room.id] !== undefined ? notes[room.id] : room.maintenanceNote;

          return (
            <div
              key={room.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-base font-semibold text-slate-900">
                      Room {room.number}
                    </div>
                    <div className="text-xs text-slate-500">{rt?.name}</div>
                  </div>
                  <StatusChip status={room.condition} />
                </div>

                <div className="mt-4">
                  <Input
                    label="Maintenance Note"
                    placeholder="e.g. AC servicing, bulb replacement..."
                    value={currentNote}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [room.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {HOUSEKEEPING_ACTIONS.map((act) => (
                  <Button
                    key={act.condition}
                    size="sm"
                    variant={
                      room.condition === act.condition
                        ? "navy"
                        : act.condition === "OutOfOrder"
                          ? "outline"
                          : "secondary"
                    }
                    onClick={() => handleUpdate(room.id, act.condition)}
                  >
                    {act.condition === "OutOfOrder" && (
                      <Wrench className="h-3 w-3" />
                    )}
                    {act.label}
                  </Button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
