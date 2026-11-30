"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BedDouble,
  CheckCircle2,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Users,
  Utensils,
  Wifi,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { SLUG_META, STAY_LISTINGS } from "@/lib/website/catalog";
import { addDaysToDate, formatDateDisplay, formatPKR } from "@/lib/format";
import { getAvailableRooms } from "@/lib/domain/availability";
import {
  calculateStayPricing,
  validateRateConstraints,
} from "@/lib/domain/pricing";
import { calculateTaxAndTotal } from "@/lib/domain/tax";
import { SiteHeader } from "@/components/website/site-header";
import { SiteFooter } from "@/components/website/site-footer";
import {
  DirectBookingModal,
  type SelectedStayOffer,
} from "@/components/website/booking-modal";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";

const CATEGORY_PILLS = [
  { label: "All Rooms", slug: "rooms" },
  { label: "Flats & Apartments", slug: "flats" },
  { label: "Studio Apartment", slug: "apartment" },
  { label: "Two Bed Flat", slug: "two-bed" },
  { label: "Three Bed Flat", slug: "three-bed" },
  { label: "Family Suites", slug: "family" },
  { label: "Karachi", slug: "karachi" },
  { label: "Islamabad", slug: "islamabad" },
];

const CITY_SUBFILTERS: Record<string, { label: string; filter: string }[]> = {
  karachi: [
    { label: "All Karachi Stays", filter: "all" },
    { label: "Deluxe Rooms", filter: "deluxe" },
    { label: "Studio Apartments", filter: "apartment" },
    { label: "Two Bed Flats", filter: "two-bed" },
  ],
  islamabad: [
    { label: "All Islamabad Stays", filter: "all" },
    { label: "Standard Rooms", filter: "standard" },
    { label: "Family Suites", filter: "family" },
    { label: "Three Bed Flats", filter: "three-bed" },
  ],
};

function StaysCategoryInner() {
  const params = useParams<{ slug: string }>();
  const slug = (params.slug ?? "rooms").toLowerCase();

  const properties = usePmsStore((s) => s.properties);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const rooms = usePmsStore((s) => s.rooms);
  const reservations = usePmsStore((s) => s.reservations);
  const rateOverrides = usePmsStore((s) => s.rateOverrides);
  const taxSettings = usePmsStore((s) => s.taxSettings);

  const [checkIn, setCheckIn] = useState("2026-12-10");
  const [checkOut, setCheckOut] = useState("2026-12-11");
  const [citySubFilter, setCitySubFilter] = useState<string>("all");
  const [selectedOffer, setSelectedOffer] = useState<SelectedStayOffer | null>(
    null
  );

  const isCityPage = slug === "karachi" || slug === "islamabad";
  const cityProperty = isCityPage
    ? properties.find((p) => p.city.toLowerCase() === slug)
    : undefined;

  const meta = SLUG_META[slug] ?? {
    title: "Rooms & Serviced Flats",
    subtitle: "Browse live inventory across Karachi and Islamabad.",
    banner: "/images/hero-banner.jpg",
  };

  const validDates = checkOut > checkIn;

  const listings = useMemo(() => {
    return STAY_LISTINGS.filter((item) => {
      const matchesSlug = item.tags.includes(slug) || item.slug === slug;
      if (!matchesSlug) return false;
      if (isCityPage && citySubFilter !== "all") {
        return item.tags.includes(citySubFilter) || item.slug === citySubFilter;
      }
      return true;
    }).map((item) => {
      const prop = properties.find((p) => p.id === item.propertyId)!;
      const rt = roomTypes.find((r) => r.id === item.roomTypeId)!;
      const freeRooms = validDates
        ? getAvailableRooms(
            rooms,
            reservations,
            item.propertyId,
            checkIn,
            checkOut,
            item.roomTypeId
          )
        : [];
      const constraint = validDates
        ? validateRateConstraints(
            rateOverrides,
            item.propertyId,
            item.roomTypeId,
            checkIn,
            checkOut
          )
        : { valid: false, reason: "Select valid dates." };
      const pricing = validDates
        ? calculateStayPricing({
            baseRate: rt?.baseRate ?? 8000,
            overrides: rateOverrides,
            propertyId: item.propertyId,
            roomTypeId: item.roomTypeId,
            checkIn,
            checkOut,
          })
        : {
            nights: 1,
            effectiveNightlyRate: rt?.baseRate ?? 8000,
            roomSubtotal: rt?.baseRate ?? 8000,
          };
      const tax = calculateTaxAndTotal(pricing.roomSubtotal, taxSettings);

      return {
        item,
        prop,
        rt,
        freeRooms,
        availableCount: constraint.valid ? freeRooms.length : 0,
        constraintReason: constraint.valid ? undefined : constraint.reason,
        pricing,
        tax,
      };
    });
  }, [
    slug,
    isCityPage,
    citySubFilter,
    properties,
    roomTypes,
    rooms,
    reservations,
    rateOverrides,
    taxSettings,
    checkIn,
    checkOut,
    validDates,
  ]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <SiteHeader />

      {/* Category / City Banner */}
      <section className="relative h-64 overflow-hidden bg-[#0F1F3D] text-white sm:h-72">
        <img
          src={meta.banner}
          alt={meta.title}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D] via-[#0F1F3D]/70 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 sm:px-6">
          <div className="text-xs font-medium text-teal-300">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            / {isCityPage ? cityProperty?.city : `Stays / ${meta.title}`}
          </div>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{meta.title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
            {meta.subtitle}
          </p>
          {cityProperty && (
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#0E9AA7]" />
                {cityProperty.address}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#0E9AA7]" />
                {cityProperty.phone}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* City-exclusive Subfilters OR Global Category Pills */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          {isCityPage ? (
            <div className="flex flex-wrap items-center gap-2">
              {CITY_SUBFILTERS[slug]?.map((tab) => (
                <button
                  key={tab.filter}
                  type="button"
                  onClick={() => setCitySubFilter(tab.filter)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    citySubFilter === tab.filter
                      ? "border-[#0E9AA7] bg-[#0E9AA7] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0E9AA7] hover:text-[#0E9AA7]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <Link
                href={slug === "karachi" ? "/stays/islamabad" : "/stays/karachi"}
                className="ml-2 text-xs font-medium text-slate-500 hover:text-[#0E9AA7]"
              >
                Switch to {slug === "karachi" ? "Islamabad" : "Karachi"} →
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {CATEGORY_PILLS.map((pill) => (
                <Link
                  key={pill.slug}
                  href={`/stays/${pill.slug}`}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    slug === pill.slug
                      ? "border-[#0E9AA7] bg-[#0E9AA7] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0E9AA7] hover:text-[#0E9AA7]"
                  }`}
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            <DatePicker
              label="Check-in"
              value={checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setCheckIn(v);
                if (v && checkOut <= v) setCheckOut(addDaysToDate(v, 1));
              }}
            />
            <DatePicker
              label="Check-out"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <div>
          <div className="mb-6 text-xs text-slate-500">
            Showing {listings.length}{" "}
            {cityProperty ? `${cityProperty.city} ` : ""}option
            {listings.length === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-slate-800">
              {formatDateDisplay(checkIn)} → {formatDateDisplay(checkOut)}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listings.map(
              ({
                item,
                prop,
                rt,
                freeRooms,
                availableCount,
                constraintReason,
                pricing,
                tax,
              }) => {
                const isAvail = availableCount > 0;
                return (
                  <div
                    key={item.roomTypeId}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden bg-slate-200">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-[#0F1F3D]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                          {prop?.city} ({prop?.code})
                        </span>
                        <span
                          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            isAvail
                              ? "bg-emerald-600 text-white"
                              : "bg-rose-600 text-white"
                          }`}
                        >
                          {isAvail
                            ? `${availableCount} available`
                            : "Unavailable"}
                        </span>
                      </div>

                      <div className="p-5">
                        <h2 className="text-base font-bold text-slate-900">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs font-medium text-[#0E9AA7]">
                          {item.subtitle}
                        </p>
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          {item.description}
                        </p>

                        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-2.5 text-[11px] text-slate-600">
                          <span className="flex items-center gap-1">
                            <Maximize2 className="h-3.5 w-3.5 text-[#0E9AA7]" />
                            {item.area}
                          </span>
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5 text-[#0E9AA7]" />
                            {item.beds.split(" ")[0]} {item.beds.split(" ")[1]}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#0E9AA7]" />
                            Max {item.maxGuests}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.highlights.map((h) => (
                            <span
                              key={h}
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                            >
                              <CheckCircle2 className="h-3 w-3 text-[#0E9AA7]" />
                              {h}
                            </span>
                          ))}
                        </div>

                        {constraintReason && (
                          <div className="mt-3 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-800">
                            {constraintReason}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-5 py-3.5">
                      <div>
                        <div className="text-[11px] text-slate-500">
                          {formatPKR(pricing.effectiveNightlyRate)} / night
                        </div>
                        <div className="text-base font-bold text-slate-900">
                          {formatPKR(tax.total)}{" "}
                          <span className="text-[11px] font-normal text-slate-500">
                            total
                          </span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        disabled={!isAvail}
                        onClick={() => {
                          if (!freeRooms[0] || !prop || !rt) return;
                          setSelectedOffer({
                            propertyId: prop.id,
                            propertyCity: prop.city,
                            propertyName: prop.name,
                            roomTypeId: rt.id,
                            roomTypeName: rt.name,
                            roomId: freeRooms[0].id,
                            roomNumber: freeRooms[0].number,
                            nightlyRate: pricing.effectiveNightlyRate,
                            checkIn,
                            checkOut,
                          });
                        }}
                      >
                        {isAvail ? "Book Now" : "Sold Out"}
                      </Button>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        {/* City-specific Amenities Strip when on Karachi or Islamabad */}
        {cityProperty && (
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              {cityProperty.city} Property Amenities & Services
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <Wifi className="mt-0.5 h-4 w-4 text-[#0E9AA7]" />
                <div>
                  <div className="font-semibold text-slate-900">
                    High-Speed Fiber Wi-Fi
                  </div>
                  <div>Complimentary across all {cityProperty.city} units</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Utensils className="mt-0.5 h-4 w-4 text-[#0E9AA7]" />
                <div>
                  <div className="font-semibold text-slate-900">
                    In-Room Dining & Kitchens
                  </div>
                  <div>24/7 room service + full kitchens in Flats</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-[#0E9AA7]" />
                <div>
                  <div className="font-semibold text-slate-900">
                    24/7 Security & Reception
                  </div>
                  <div>{cityProperty.address}</div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <DirectBookingModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}

export default function StaysCategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Loading stays...
        </div>
      }
    >
      <StaysCategoryInner />
    </Suspense>
  );
}
