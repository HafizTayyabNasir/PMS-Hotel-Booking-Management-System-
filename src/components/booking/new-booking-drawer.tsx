"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import {
  bookingFormSchema,
  ReservationSourceValues,
  type BookingFormValues,
} from "@/lib/types";
import { addDaysToDate, formatPKR } from "@/lib/format";
import { calculateStayPricing } from "@/lib/domain/pricing";
import { calculateTaxAndTotal } from "@/lib/domain/tax";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function NewBookingDrawer() {
  const { toast } = useToast();
  const isOpen = usePmsStore((s) => s.isNewBookingOpen);
  const prefill = usePmsStore((s) => s.bookingPrefill);
  const closeDrawer = usePmsStore((s) => s.closeNewBookingDrawer);
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const rateOverrides = usePmsStore((s) => s.rateOverrides);
  const taxSettings = usePmsStore((s) => s.taxSettings);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);
  const createBooking = usePmsStore((s) => s.createBooking);

  const [submitError, setSubmitError] = useState<string | null>(null);

  const defaultPropId =
    prefill?.propertyId ??
    (selectedPropertyId === "ALL" ? properties[0]?.id : selectedPropertyId) ??
    "prop-khi";

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<BookingFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(bookingFormSchema) as any,
    defaultValues: {
      guestName: "",
      guestPhone: "",
      guestEmail: "",
      propertyId: defaultPropId,
      roomId: "",
      checkIn: selectedStartDate,
      checkOut: addDaysToDate(selectedStartDate, 1),
      nightlyRate: 8000,
      source: "Direct",
      notes: "",
    },
  });

  const watchedPropertyId = useWatch({ control, name: "propertyId" });
  const watchedRoomId = useWatch({ control, name: "roomId" });
  const watchedCheckIn = useWatch({ control, name: "checkIn" });
  const watchedCheckOut = useWatch({ control, name: "checkOut" });
  const watchedRate = useWatch({ control, name: "nightlyRate" });

  const propertyRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === watchedPropertyId),
    [rooms, watchedPropertyId]
  );

  useEffect(() => {
    if (!isOpen) return;
    const propId =
      prefill?.propertyId ??
      (selectedPropertyId === "ALL" ? properties[0]?.id : selectedPropertyId) ??
      "prop-khi";
    const propRooms = rooms.filter((r) => r.propertyId === propId);
    const targetRoomId = prefill?.roomId ?? propRooms[0]?.id ?? "";
    const targetRoom = rooms.find((r) => r.id === targetRoomId);
    const rt = roomTypes.find((t) => t.id === targetRoom?.roomTypeId);
    const ci = prefill?.checkIn ?? selectedStartDate;
    const co = prefill?.checkOut ?? addDaysToDate(ci, 1);

    const pricing = rt
      ? calculateStayPricing({
          baseRate: rt.baseRate,
          overrides: rateOverrides,
          propertyId: propId,
          roomTypeId: rt.id,
          checkIn: ci,
          checkOut: co,
        })
      : null;

    reset({
      guestName: prefill?.guestName ?? "",
      guestPhone: prefill?.guestPhone ?? "",
      guestEmail: prefill?.guestEmail ?? "",
      propertyId: propId,
      roomId: targetRoomId,
      checkIn: ci,
      checkOut: co,
      nightlyRate: pricing?.effectiveNightlyRate ?? rt?.baseRate ?? 8000,
      source: prefill?.source ?? "Direct",
      notes: prefill?.notes ?? "",
    });
  }, [
    isOpen,
    prefill,
    selectedPropertyId,
    selectedStartDate,
    properties,
    rooms,
    roomTypes,
    rateOverrides,
    reset,
  ]);

  // Update room & rate when property changes manually
  const handlePropertyChange = (newPropId: string) => {
    setValue("propertyId", newPropId);
    const firstRoom = rooms.find((r) => r.propertyId === newPropId);
    if (firstRoom) {
      setValue("roomId", firstRoom.id);
      const rt = roomTypes.find((t) => t.id === firstRoom.roomTypeId);
      if (rt) {
        const pricing = calculateStayPricing({
          baseRate: rt.baseRate,
          overrides: rateOverrides,
          propertyId: newPropId,
          roomTypeId: rt.id,
          checkIn: watchedCheckIn,
          checkOut: watchedCheckOut,
        });
        setValue("nightlyRate", pricing.effectiveNightlyRate);
      }
    }
  };

  const handleRoomChange = (newRoomId: string) => {
    setValue("roomId", newRoomId);
    const rm = rooms.find((r) => r.id === newRoomId);
    const rt = roomTypes.find((t) => t.id === rm?.roomTypeId);
    if (rm && rt) {
      const pricing = calculateStayPricing({
        baseRate: rt.baseRate,
        overrides: rateOverrides,
        propertyId: rm.propertyId,
        roomTypeId: rt.id,
        checkIn: watchedCheckIn,
        checkOut: watchedCheckOut,
      });
      setValue("nightlyRate", pricing.effectiveNightlyRate);
    }
  };

  const liveSummary = useMemo(() => {
    const selectedRoom = rooms.find((r) => r.id === watchedRoomId);
    const rt = roomTypes.find((t) => t.id === selectedRoom?.roomTypeId);
    const pricing = calculateStayPricing({
      baseRate: rt?.baseRate ?? 0,
      overrides: rateOverrides,
      propertyId: watchedPropertyId,
      roomTypeId: rt?.id ?? "",
      checkIn: watchedCheckIn,
      checkOut: watchedCheckOut,
      customNightlyRate: Number(watchedRate) || undefined,
    });
    const tax = calculateTaxAndTotal(pricing.roomSubtotal, taxSettings);
    return {
      nights: pricing.nights,
      roomSubtotal: pricing.roomSubtotal,
      ...tax,
    };
  }, [
    rooms,
    roomTypes,
    rateOverrides,
    taxSettings,
    watchedRoomId,
    watchedPropertyId,
    watchedCheckIn,
    watchedCheckOut,
    watchedRate,
  ]);

  const onSubmit = (values: BookingFormValues) => {
    setSubmitError(null);
    const result = createBooking(values);
    if (!result.ok) {
      setSubmitError(result.message);
      return;
    }
    toast({
      title: "Booking Confirmed",
      description: result.message,
      type: "success",
    });
  };

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setSubmitError(null);
          closeDrawer();
        }
      }}
      title="New Booking"
      description="Create a confirmed reservation. Overlap and room rules are checked automatically."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Guest Name *"
          placeholder="e.g. Ayesha Siddiqui"
          error={errors.guestName?.message}
          {...register("guestName")}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Phone *"
            placeholder="+92-300-0000000"
            error={errors.guestPhone?.message}
            {...register("guestPhone")}
          />
          <Input
            label="Email (optional)"
            type="email"
            placeholder="guest@example.com"
            error={errors.guestEmail?.message}
            {...register("guestEmail")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Property *"
            value={watchedPropertyId}
            onChange={(e) => handlePropertyChange(e.target.value)}
            options={properties.map((p) => ({
              value: p.id,
              label: `${p.city} (${p.code})`,
            }))}
          />
          <Select
            label="Room *"
            value={watchedRoomId}
            onChange={(e) => handleRoomChange(e.target.value)}
            error={errors.roomId?.message}
            options={propertyRooms.map((r) => {
              const rt = roomTypes.find((t) => t.id === r.roomTypeId);
              return {
                value: r.id,
                label: `Room ${r.number} (${rt?.name ?? ""})${r.condition === "OutOfOrder" ? " - Out of Order" : ""}`,
              };
            })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <DatePicker
            label="Check-in *"
            error={errors.checkIn?.message}
            {...register("checkIn")}
          />
          <DatePicker
            label="Check-out *"
            error={errors.checkOut?.message}
            {...register("checkOut")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nightly Rate (PKR) *"
            type="number"
            min={1}
            error={errors.nightlyRate?.message}
            {...register("nightlyRate")}
          />
          <Select
            label="Booking Source"
            error={errors.source?.message}
            {...register("source")}
            options={ReservationSourceValues.map((s) => ({
              value: s,
              label:
                s === "BookingCom"
                  ? "Booking.com"
                  : s === "WalkIn"
                    ? "Walk-in"
                    : s,
            }))}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-700">Notes</label>
          <textarea
            rows={2}
            placeholder="Special requests or arrival notes..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0E9AA7] focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/20"
            {...register("notes")}
          />
        </div>

        {/* Live Pricing Summary */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="mb-2 font-semibold text-slate-800">
            Estimated Stay Charges
          </div>
          <div className="space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span>
                Room ({liveSummary.nights} night
                {liveSummary.nights === 1 ? "" : "s"})
              </span>
              <span className="font-medium text-slate-900">
                {formatPKR(liveSummary.roomSubtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>
                {taxSettings.name} ({taxSettings.rate}%{" "}
                {taxSettings.inclusive ? "inclusive" : "exclusive"})
              </span>
              <span className="font-medium text-slate-900">
                {formatPKR(liveSummary.taxAmount)}
              </span>
            </div>
            {liveSummary.serviceCharge > 0 && (
              <div className="flex justify-between">
                <span>Service Charge ({taxSettings.serviceChargeRate}%)</span>
                <span className="font-medium text-slate-900">
                  {formatPKR(liveSummary.serviceCharge)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
              <span>Total</span>
              <span className="text-[#0E9AA7]">
                {formatPKR(liveSummary.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={closeDrawer}>
            Cancel
          </Button>
          <Button type="submit">Confirm Booking</Button>
        </div>
      </form>
    </Drawer>
  );
}
