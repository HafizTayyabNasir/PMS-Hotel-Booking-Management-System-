"use client";

import React, { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { formatDateDisplay, formatPKR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/components/ui/toast";

export default function RatesPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const rateOverrides = usePmsStore((s) => s.rateOverrides);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);
  const addRateOverride = usePmsStore((s) => s.addRateOverride);
  const deleteRateOverride = usePmsStore((s) => s.deleteRateOverride);

  const activeProp =
    properties.find((p) => p.id === selectedPropertyId) ?? properties[0];
  const propRoomTypes = useMemo(
    () => roomTypes.filter((rt) => rt.propertyId === activeProp?.id),
    [roomTypes, activeProp]
  );

  const [roomTypeId, setRoomTypeId] = useState(propRoomTypes[0]?.id ?? "");
  const [startDate, setStartDate] = useState(selectedStartDate);
  const [endDate, setEndDate] = useState(selectedStartDate);
  const [rate, setRate] = useState(String(propRoomTypes[0]?.baseRate ?? 8000));
  const [minStay, setMinStay] = useState("1");
  const [stopSell, setStopSell] = useState(false);

  const effectiveRoomTypeId =
    propRoomTypes.find((t) => t.id === roomTypeId)?.id ??
    propRoomTypes[0]?.id ??
    "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (endDate < startDate) {
      toast({
        title: "Invalid range",
        description: "End date must be on or after start date.",
        type: "error",
      });
      return;
    }
    const res = addRateOverride({
      propertyId: activeProp.id,
      roomTypeId: effectiveRoomTypeId,
      startDate,
      endDate,
      rate: Number(rate),
      minStay: Number(minStay) > 1 ? Number(minStay) : undefined,
      stopSell,
    });
    toast({
      title: "Rate Override Saved",
      description: res.message,
      type: "success",
    });
  };

  const propOverrides = rateOverrides.filter(
    (o) => o.propertyId === activeProp?.id
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Rates & Restrictions — {activeProp?.name}
        </h1>
        <p className="text-sm text-slate-500">
          Bulk-update nightly rates, minimum stay, and stop-sell rules. Changes
          affect new bookings only.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Bulk Rate / Restriction Update
          </h2>
          <Select
            label="Room Type"
            value={effectiveRoomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            options={propRoomTypes.map((rt) => ({
              value: rt.id,
              label: `${rt.name} (Base: ${formatPKR(rt.baseRate)})`,
            }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Override Rate (PKR)"
              type="number"
              min={1}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              required
            />
            <Input
              label="Minimum Stay (Nights)"
              type="number"
              min={1}
              value={minStay}
              onChange={(e) => setMinStay(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={stopSell}
              onChange={(e) => setStopSell(e.target.checked)}
              className="rounded border-slate-300 text-[#0E9AA7]"
            />
            Stop Sell (block new bookings for these dates)
          </label>
          <Button type="submit">Apply Rate Override</Button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Active Rate Overrides ({propOverrides.length})
          </h2>
          {propOverrides.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No overrides configured. Base room type rates apply.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {propOverrides.map((o) => {
                const rt = roomTypes.find((t) => t.id === o.roomTypeId);
                return (
                  <div
                    key={o.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {rt?.name} • {formatPKR(o.rate)}/night
                      </div>
                      <div className="text-slate-500">
                        {formatDateDisplay(o.startDate)} →{" "}
                        {formatDateDisplay(o.endDate)}
                        {o.minStay ? ` • Min ${o.minStay} nights` : ""}
                        {o.stopSell ? " • STOP SELL" : ""}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteRateOverride(o.id)}
                      aria-label="Delete override"
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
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
