"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { SiteHeader } from "@/components/website/site-header";
import { SiteFooter } from "@/components/website/site-footer";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function ContactPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [property, setProperty] = useState("Karachi");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast({
      title: "Inquiry Sent (Demo)",
      description: `Thank you ${name}. Our ${property} reservations desk will respond shortly.`,
      type: "success",
    });
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <SiteHeader />

      <section className="bg-[#0F1F3D] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 className="text-3xl font-bold">Contact & Reservations Desk</h1>
          <p className="mt-2 text-sm text-slate-300">
            Reach our Karachi or Islamabad property desks for group bookings,
            long-stay flats, or corporate contracts.
          </p>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="space-y-5">
          {properties.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0E9AA7]">
                {p.city} ({p.code})
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {p.name}
              </h2>
              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>{p.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{p.phone} (Demo)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>
                    reservations.{p.code.toLowerCase()}@paramount-demo.local
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-base font-bold text-slate-900">
            Send an Inquiry
          </h2>
          {submitted && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              Your demo inquiry has been logged.
            </div>
          )}
          <Input
            label="Your Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email *"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Select
            label="Property"
            value={property}
            onChange={(e) => setProperty(e.target.value)}
            options={[
              { value: "Karachi", label: "Paramount Hotel Karachi" },
              { value: "Islamabad", label: "Paramount Suites Islamabad" },
              { value: "Corporate", label: "Corporate / Multi-city" },
            ]}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700">
              Message *
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your stay dates, flat requirements, or corporate inquiry..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0E9AA7] focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/20"
            />
          </div>
          <Button type="submit">
            <Send className="h-4 w-4" />
            Send Message
          </Button>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
