import React from "react";
import Link from "next/link";
import { Award, Building2, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { SiteHeader } from "@/components/website/site-header";
import { SiteFooter } from "@/components/website/site-footer";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <SiteHeader />

      {/* Banner */}
      <section className="relative h-72 overflow-hidden bg-[#0F1F3D] text-white">
        <img
          src="/images/hero-banner.jpg"
          alt="Paramount Hospitality Group"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3D] via-[#0F1F3D]/70 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0E9AA7]">
            About Paramount Hospitality Group
          </span>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Modern Pakistani Hospitality Across Karachi & Islamabad
          </h1>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">
              Hotel Rooms, Serviced Flats & Family Residences Under One Roof
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Paramount Hospitality Group operates boutique hotel rooms and
              fully serviced residential flats in Pakistan&apos;s two key hubs:
              Clifton Block 4 in Karachi and Sector F-6/3 in Islamabad.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              Every room, studio apartment, two-bed flat, and three-bed family
              suite is powered by our unified Paramount PMS — giving guests
              real-time availability, transparent PKR pricing, and instant
              confirmations.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/stays/rooms">
                <Button>Explore Rooms</Button>
              </Link>
              <Link href="/stays/flats">
                <Button variant="secondary">Explore Flats & Suites</Button>
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <img
              src="/images/two-bed-flat.jpg"
              alt="Paramount Serviced Apartments"
              className="h-72 w-full object-cover"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Building2,
              title: "2 Prime Locations",
              desc: "Clifton Karachi & Sector F-6/3 Islamabad.",
            },
            {
              icon: Users,
              title: "Rooms & Family Flats",
              desc: "From solo Deluxe rooms to 3-bed family flats.",
            },
            {
              icon: ShieldCheck,
              title: "24/7 Security & Power",
              desc: "Gated properties with uninterrupted backup.",
            },
            {
              icon: Award,
              title: "Unified PMS Stack",
              desc: "Instant check-in, digital folios & channel sync.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <Icon className="h-6 w-6 text-[#0E9AA7]" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">
            Why Clients & Corporate Teams Choose Paramount
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs text-slate-700">
            {[
              "Transparent PKR rates with Sample tax breakdown",
              "Same-day check-in & flexible corporate billing",
              "Dedicated housekeeping & maintenance tracking",
            ].map((point) => (
              <div key={point} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E9AA7]" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
