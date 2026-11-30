"use client";

import React from "react";
import {
  Bot,
  CreditCard,
  Globe,
  Info,
  MessageSquare,
  Smartphone,
  UtensilsCrossed,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ADDONS = [
  {
    id: "ai-pricing",
    title: "AI Demand & Rate Suggestions",
    icon: Bot,
    summary:
      "Illustrative preview: Automated occupancy forecasting and dynamic nightly rate recommendations for Karachi & Islamabad.",
    bullets: [
      "Suggested Karachi Deluxe weekend rate: PKR 9,200 (+15% vs base)",
      "Suggested Islamabad Standard corporate midweek rate: PKR 7,500",
      "Confidence score and competitor benchmark chart (illustrative)",
    ],
  },
  {
    id: "whatsapp",
    title: "WhatsApp Booking Confirmations",
    icon: MessageSquare,
    summary:
      "Illustrative preview: Automated WhatsApp Business template messages for booking confirmations and check-in reminders.",
    bullets: [
      "Template: 'Welcome to Paramount Hotel Karachi! Your booking KHI-0001 is confirmed.'",
      "Pre-arrival directions & check-in time reminder",
      "Opt-in status tracking per guest profile",
    ],
  },
  {
    id: "payment-links",
    title: "Online Payment Links",
    icon: CreditCard,
    summary:
      "Illustrative preview: Generate hosted card/bank payment links from any guest folio.",
    bullets: [
      "One-click payment link generation for advance deposits",
      "Automatic folio balance reconciliation upon webhook confirmation",
      "Supports Visa, Mastercard, and local bank rails (illustrative)",
    ],
  },
  {
    id: "booking-engine",
    title: "Direct Booking Engine",
    icon: Globe,
    summary:
      "Illustrative preview: Commission-free web booking widget embedded on paramount-hotels.example.",
    bullets: [
      "Real-time room type availability synced with Paramount PMS",
      "Promo codes and corporate rate plans",
      "Instant confirmation reference generation",
    ],
  },
  {
    id: "self-checkin",
    title: "Guest Self Check-in",
    icon: Smartphone,
    summary:
      "Illustrative preview: Mobile pre-arrival registration and digital ID upload.",
    bullets: [
      "Guest uploads ID document and signs registration card before arrival",
      "Front desk receives pre-verified arrival status",
      "Optional digital key / QR code dispatch",
    ],
  },
  {
    id: "restaurant-pos",
    title: "Restaurant POS",
    icon: UtensilsCrossed,
    summary:
      "Illustrative preview: Post dining and room-service bills directly to the guest's PMS folio.",
    bullets: [
      "Table & room-service order entry",
      "One-click 'Charge to Room 101' folio posting",
      "End-of-day F&B revenue summary in Reports",
    ],
  },
];

export default function FutureAddonsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Future Add-ons (Illustrative Previews)
        </h1>
        <p className="text-sm text-slate-500">
          Optional modules available for future phases of Paramount PMS.
        </p>
      </div>

      {/* Required Banner */}
      <div
        role="note"
        className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
      >
        <Info className="h-4 w-4 shrink-0 text-amber-600" />
        <span>Preview - not included in current scope</span>
      </div>

      <Tabs defaultValue={ADDONS[0].id}>
        <TabsList className="flex flex-wrap h-auto">
          {ADDONS.map((a) => (
            <TabsTrigger key={a.id} value={a.id}>
              {a.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {ADDONS.map((addon) => {
          const Icon = addon.icon;
          return (
            <TabsContent key={addon.id} value={addon.id}>
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F1F3D] text-[#0E9AA7]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        {addon.title}
                      </h2>
                      <p className="text-xs text-slate-500">{addon.summary}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    Illustrative Preview
                  </span>
                </div>

                <div className="mt-5 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Illustrative Capabilities
                  </div>
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                    {addon.bullets.map((b, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0E9AA7]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
