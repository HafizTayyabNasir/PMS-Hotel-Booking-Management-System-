"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, ChevronDown, Lock, Menu, X } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { WEBSITE_CATEGORIES } from "@/lib/website/catalog";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const currentUser = usePmsStore((s) => s.currentUser);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      {/* Top utility strip */}
      <div className="bg-[#0F1F3D] px-4 py-1.5 text-[11px] text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span>
            Paramount Hospitality Group • Karachi (Clifton) & Islamabad (F-6/3)
          </span>
          <div className="hidden items-center gap-4 sm:flex">
            <span>Direct Booking Best Rate Guarantee</span>
            <Link href="/contact" className="text-[#0E9AA7] hover:underline">
              24/7 Reservations Desk
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation bar with Daraz-style category dropdowns */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F1F3D] text-white">
            <Building2 className="h-5 w-5 text-[#0E9AA7]" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-[#0F1F3D]">
              Paramount Hospitality
            </div>
            <div className="text-[11px] text-slate-500">
              Hotels • Flats • Suites
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0E9AA7]"
          >
            Home
          </Link>

          {WEBSITE_CATEGORIES.map((cat) => (
            <div
              key={cat.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(cat.label)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                href={cat.href}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0E9AA7]"
              >
                <span>{cat.label}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </Link>

              {openMenu === cat.label && (
                <div className="absolute left-0 top-full z-50 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  {cat.sublinks.map((sub) => (
                    <Link
                      key={sub.href + sub.label}
                      href={sub.href}
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50/70 hover:text-[#0E9AA7]"
                    >
                      <span>{sub.label}</span>
                      {sub.badge && (
                        <span className="rounded-full bg-[#0E9AA7]/15 px-2 py-0.5 text-[10px] font-semibold text-[#0E9AA7]">
                          {sub.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <Link
            href="/about"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0E9AA7]"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0E9AA7]"
          >
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/stays/flats" className="hidden sm:inline-block">
            <Button variant="secondary" size="sm">
              Explore Flats
            </Button>
          </Link>
          <Link href={currentUser ? "/dashboard" : "/login"}>
            <Button variant="navy" size="sm">
              <Lock className="h-3.5 w-3.5 text-[#0E9AA7]" />
              {currentUser ? "Open PMS" : "Staff Portal (PMS)"}
            </Button>
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="space-y-3 text-sm">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block font-medium text-slate-800"
            >
              Home
            </Link>
            {WEBSITE_CATEGORIES.map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {cat.label}
                </div>
                <div className="grid grid-cols-2 gap-1.5 pl-2">
                  {cat.sublinks.map((sub) => (
                    <Link
                      key={sub.href + sub.label}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="text-xs text-slate-700 hover:text-[#0E9AA7]"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex gap-4 border-t border-slate-100 pt-2">
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="font-medium text-slate-800"
              >
                About
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="font-medium text-slate-800"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
