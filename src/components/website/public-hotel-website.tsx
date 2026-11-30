"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  ConciergeBell,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Utensils,
  Wifi,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { STAY_LISTINGS } from "@/lib/website/catalog";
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
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";

const DARAZ_CATEGORY_CARDS = [
  {
    title: "Deluxe Rooms",
    subtitle: "Karachi • Clifton",
    href: "/stays/deluxe",
    image: "/images/deluxe-room.jpg",
    tag: "From PKR 8,000",
  },
  {
    title: "Standard Rooms",
    subtitle: "Islamabad • F-6/3",
    href: "/stays/standard",
    image: "/images/standard-room.jpg",
    tag: "From PKR 7,000",
  },
  {
    title: "Studio Apartments",
    subtitle: "Serviced Kitchenette",
    href: "/stays/apartment",
    image: "/images/two-bed-flat.jpg",
    tag: "From PKR 10,500",
  },
  {
    title: "Two Bed Flats",
    subtitle: "Living + Kitchen",
    href: "/stays/two-bed",
    image: "/images/two-bed-flat.jpg",
    tag: "From PKR 14,500",
  },
  {
    title: "Three Bed Flats",
    subtitle: "Margalla View",
    href: "/stays/three-bed",
    image: "/images/three-bed-family.jpg",
    tag: "From PKR 18,500",
  },
  {
    title: "Family Suites",
    subtitle: "Up to 4-6 Guests",
    href: "/stays/family",
    image: "/images/three-bed-family.jpg",
    tag: "From PKR 16,000",
  },
];

export function PublicHotelWebsite() {
  const properties = usePmsStore((s) => s.properties);
  const roomTypes = usePmsStore((s) => s.roomTypes);
  const rooms = usePmsStore((s) => s.rooms);
  const reservations = usePmsStore((s) => s.reservations);
  const rateOverrides = usePmsStore((s) => s.rateOverrides);
  const taxSettings = usePmsStore((s) => s.taxSettings);

  const [searchPropId, setSearchPropId] = useState<string>("ALL");
  const [categoryTab, setCategoryTab] = useState<"all" | "rooms" | "flats">(
    "all"
  );
  const [checkIn, setCheckIn] = useState<string>("2026-12-10");
  const [checkOut, setCheckOut] = useState<string>("2026-12-11");
  const [guestsCount, setGuestsCount] = useState<string>("2");
  const [selectedOffer, setSelectedOffer] = useState<SelectedStayOffer | null>(
    null
  );

  const validDates = checkOut > checkIn;

  const roomOffers = useMemo(() => {
    return STAY_LISTINGS.filter((item) => {
      if (searchPropId !== "ALL" && item.propertyId !== searchPropId) {
        return false;
      }
      if (categoryTab !== "all" && item.category !== categoryTab) {
        return false;
      }
      return true;
    }).map((item) => {
      const property = properties.find((p) => p.id === item.propertyId)!;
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
        : {
            valid: false,
            reason: "Select valid check-in & check-out dates.",
          };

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
        roomType: rt,
        property,
        freeRooms,
        availableCount: constraint.valid ? freeRooms.length : 0,
        constraintReason: constraint.valid ? undefined : constraint.reason,
        pricing,
        tax,
      };
    });
  }, [
    properties,
    roomTypes,
    rooms,
    reservations,
    rateOverrides,
    taxSettings,
    searchPropId,
    categoryTab,
    checkIn,
    checkOut,
    validDates,
  ]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <SiteHeader />

      {/* Top City Selection Cards: Karachi & Islamabad FIRST */}
      <section className="relative overflow-hidden bg-[#0F1F3D] text-white">
        <img
          src="/images/hero-banner.jpg"
          alt="Paramount Hospitality Group"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F1F3D]/90 via-[#0F1F3D]/85 to-[#0F1F3D]" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-teal-200">
              <Sparkles className="h-3.5 w-3.5 text-[#0E9AA7]" />
              Select Your Destination
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Paramount Hospitality Group
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
              Choose Karachi or Islamabad to explore city-exclusive hotel rooms,
              serviced apartments, and family flats with live PMS availability.
            </p>
          </div>

          {/* Prominent Karachi & Islamabad Cards */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {properties.map((p) => {
              const isKhi = p.code === "KHI";
              const cityUnits = rooms.filter((r) => r.propertyId === p.id);
              const cityFree = getAvailableRooms(
                rooms,
                reservations,
                p.id,
                checkIn,
                checkOut
              ).length;

              return (
                <Link
                  key={p.id}
                  href={`/stays/${p.city.toLowerCase()}`}
                  className="group relative overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-2xl transition-all hover:-translate-y-1 hover:border-[#0E9AA7]"
                >
                  <div className="relative h-56 overflow-hidden bg-slate-200">
                    <img
                      src={
                        isKhi
                          ? "/images/deluxe-room.jpg"
                          : "/images/three-bed-family.jpg"
                      }
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D]/85 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#0F1F3D]/90 px-3 py-1 text-xs font-semibold text-white">
                      {p.city} ({p.code})
                    </span>
                    <span className="absolute right-4 top-4 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                      {cityFree} / {cityUnits.length} Available
                    </span>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h2 className="text-xl font-bold">{p.name}</h2>
                      <p className="mt-0.5 text-xs text-slate-200">
                        {isKhi
                          ? "Deluxe Rooms • Studio Apartments • Two Bed Flats"
                          : "Standard Rooms • Family Suites • Three Bed Flats"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-5 py-4">
                    <div className="space-y-0.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <MapPin className="h-3.5 w-3.5 text-[#0E9AA7]" />
                        <span>{p.address}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {isKhi ? "Starting from PKR 8,000/night" : "Starting from PKR 7,000/night"}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#0E9AA7] px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-[#0B838E]">
                      Open {p.city}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Quick Availability Search Bar */}
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Select
                label="Destination / Property"
                value={searchPropId}
                onChange={(e) => setSearchPropId(e.target.value)}
                options={[
                  { value: "ALL", label: "All Properties (KHI & ISB)" },
                  ...properties.map((p) => ({
                    value: p.id,
                    label: `${p.city} — ${p.name}`,
                  })),
                ]}
              />
              <DatePicker
                label="Check-in Date"
                value={checkIn}
                onChange={(e) => {
                  const val = e.target.value;
                  setCheckIn(val);
                  if (val && checkOut <= val) {
                    setCheckOut(addDaysToDate(val, 1));
                  }
                }}
              />
              <DatePicker
                label="Check-out Date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
              <Select
                label="Guests"
                value={guestsCount}
                onChange={(e) => setGuestsCount(e.target.value)}
                options={[
                  { value: "1", label: "1 Adult" },
                  { value: "2", label: "2 Adults" },
                  { value: "4", label: "Family (4 Guests)" },
                  { value: "6", label: "Group (6 Guests)" },
                ]}
              />
              <div className="flex items-end">
                <a href="#rooms" className="w-full">
                  <Button className="w-full" size="lg">
                    Check Availability
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daraz.pk-style Category Cards Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Browse by Stay Category
          </h2>
          <Link
            href="/stays/flats"
            className="text-xs font-semibold text-[#0E9AA7] hover:underline"
          >
            View all flats & rooms →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {DARAZ_CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0E9AA7] hover:shadow-md"
            >
              <div className="relative h-24 overflow-hidden bg-slate-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-[#0F1F3D]/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {cat.tag}
                </span>
              </div>
              <div className="p-2.5">
                <div className="text-xs font-bold text-slate-900 group-hover:text-[#0E9AA7]">
                  {cat.title}
                </div>
                <div className="text-[11px] text-slate-500">{cat.subtitle}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Available Rooms & Flats Section */}
      <section id="rooms" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Available Rooms, Flats & Family Suites
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live availability for{" "}
              <span className="font-medium text-slate-800">
                {formatDateDisplay(checkIn)} → {formatDateDisplay(checkOut)}
              </span>{" "}
              ({guestsCount} guest{guestsCount === "1" ? "" : "s"}).
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
            {(
              [
                { id: "all", label: "All Stays" },
                { id: "rooms", label: "Hotel Rooms" },
                { id: "flats", label: "Flats & Apartments" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  categoryTab === tab.id
                    ? "bg-[#0F1F3D] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {roomOffers.map((offer) => {
            const isAvailable = offer.availableCount > 0;

            return (
              <div
                key={offer.item.roomTypeId}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="relative h-52 overflow-hidden bg-slate-200">
                    <img
                      src={offer.item.image}
                      alt={offer.item.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#0F1F3D]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {offer.property.city} ({offer.property.code})
                    </span>
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        isAvailable
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {isAvailable
                        ? `${offer.availableCount} left`
                        : "Sold Out"}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {offer.item.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#0E9AA7]">
                          {offer.item.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      {offer.item.description}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-2.5 text-[11px] text-slate-600">
                      <span className="flex items-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5 text-[#0E9AA7]" />
                        {offer.item.area}
                      </span>
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5 text-[#0E9AA7]" />
                        {offer.item.beds.split(" ")[0]}{" "}
                        {offer.item.beds.split(" ")[1]}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#0E9AA7]" />
                        Max {offer.item.maxGuests}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {offer.item.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {h}
                        </span>
                      ))}
                    </div>

                    {offer.constraintReason && (
                      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                        {offer.constraintReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div>
                    <div className="text-[11px] text-slate-500">
                      {offer.pricing.nights} night(s) •{" "}
                      {formatPKR(offer.pricing.effectiveNightlyRate)}/night
                    </div>
                    <div className="text-base font-bold text-slate-900">
                      {formatPKR(offer.tax.total)}{" "}
                      <span className="text-[11px] font-normal text-slate-500">
                        incl. {taxSettings.name}
                      </span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    disabled={!isAvailable}
                    onClick={() => {
                      if (!offer.freeRooms[0] || !offer.roomType) return;
                      setSelectedOffer({
                        propertyId: offer.property.id,
                        propertyCity: offer.property.city,
                        propertyName: offer.property.name,
                        roomTypeId: offer.roomType.id,
                        roomTypeName: offer.roomType.name,
                        roomId: offer.freeRooms[0].id,
                        roomNumber: offer.freeRooms[0].number,
                        nightlyRate: offer.pricing.effectiveNightlyRate,
                        checkIn,
                        checkOut,
                      });
                    }}
                  >
                    {isAvailable ? "Book Now" : "Unavailable"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Properties Showcase */}
      <section
        id="properties"
        className="border-y border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">Our Properties</h2>
          <p className="mt-1 text-sm text-slate-500">
            Two signature addresses connected to one unified Paramount PMS.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {properties.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]"
              >
                <img
                  src={
                    p.code === "KHI"
                      ? "/images/deluxe-room.jpg"
                      : "/images/three-bed-family.jpg"
                  }
                  alt={p.name}
                  className="h-44 w-full object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0E9AA7]">
                      {p.city} ({p.code})
                    </span>
                    <div className="flex items-center gap-1 text-xs font-medium text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      4.9 / 5
                    </div>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">
                    {p.name}
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{p.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{p.phone}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/stays/${p.city.toLowerCase()}`}
                      className="inline-block"
                    >
                      <Button variant="secondary" size="sm">
                        Explore {p.city} Stays
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section id="amenities" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Signature Amenities
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Designed for business executives, families, and diplomatic guests.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Wifi,
              title: "High-Speed Fiber Wi-Fi",
              desc: "Dedicated business-grade connectivity across all rooms & flats.",
            },
            {
              icon: Utensils,
              title: "All-Day Dining & Café",
              desc: "Pakistani & continental cuisine with 24-hour in-room dining.",
            },
            {
              icon: ConciergeBell,
              title: "24/7 Concierge & Transfers",
              desc: "Airport pickups and city chauffeur arrangements on request.",
            },
            {
              icon: ShieldCheck,
              title: "Gated Security & Power",
              desc: "Round-the-clock security and uninterrupted backup power.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0E9AA7]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reviews */}
      <section
        id="reviews"
        className="border-t border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Guest Experiences
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                name: "Zainab K. (Demo Review)",
                stay: "Paramount Hotel Karachi",
                quote:
                  "Effortless direct booking and spotless Deluxe room in Clifton. Check-in took less than two minutes.",
              },
              {
                name: "Hamza M. (Demo Review)",
                stay: "Two Bed Flat — Karachi",
                quote:
                  "Stayed a week with family in the Two Bed serviced flat. Full kitchen and hotel housekeeping made it effortless.",
              },
              {
                name: "Corporate Travel Desk (Demo)",
                stay: "Islamabad Three Bed Residence",
                quote:
                  "Our team books both cities regularly—real-time availability and instant invoices make reconciliation easy.",
              },
            ].map((rev) => (
              <div
                key={rev.name}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
              >
                <div className="flex gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm text-slate-700">
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <div className="mt-4 text-xs font-semibold text-slate-900">
                  {rev.name}
                </div>
                <div className="text-[11px] text-slate-500">{rev.stay}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
      <DirectBookingModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}
