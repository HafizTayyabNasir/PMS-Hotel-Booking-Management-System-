import React from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#0F1F3D] py-12 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <Building2 className="h-5 w-5 text-[#0E9AA7]" />
            <span className="text-sm font-bold">
              Paramount Hospitality Group
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Luxury hotel rooms, serviced apartments, two-bed & three-bed family
            flats across Karachi and Islamabad — synced live with Paramount PMS.
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white">
            Rooms & Flats
          </div>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link href="/stays/rooms" className="hover:text-[#0E9AA7]">
                All Hotel Rooms
              </Link>
            </li>
            <li>
              <Link href="/stays/flats" className="hover:text-[#0E9AA7]">
                Serviced Flats & Apartments
              </Link>
            </li>
            <li>
              <Link href="/stays/two-bed" className="hover:text-[#0E9AA7]">
                Two Bed Flats
              </Link>
            </li>
            <li>
              <Link href="/stays/three-bed" className="hover:text-[#0E9AA7]">
                Three Bed Flats
              </Link>
            </li>
            <li>
              <Link href="/stays/family" className="hover:text-[#0E9AA7]">
                Family Suites
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white">
            Explore
          </div>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link href="/stays/karachi" className="hover:text-[#0E9AA7]">
                Karachi — Clifton Block 4
              </Link>
            </li>
            <li>
              <Link href="/stays/islamabad" className="hover:text-[#0E9AA7]">
                Islamabad — Sector F-6/3
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#0E9AA7]">
                About Paramount
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#0E9AA7]">
                Contact & Inquiries
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white">
            Management Portal
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Staff & management access for Room Calendar, Front Desk,
            Housekeeping, Billing, and Channel Manager.
          </p>
          <Link
            href="/login"
            className="mt-3 inline-block text-xs font-semibold text-[#0E9AA7] hover:underline"
          >
            Staff Portal (PMS Login) →
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6">
        Paramount Hospitality Group — Demo Public Website & Property Management
        System
      </div>
    </footer>
  );
}
