"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  User as UserIcon,
} from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { addDaysToDate, formatDateShort } from "@/lib/format";
import { DEMO_RANGE_DAYS } from "@/lib/store/seed";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

const ROUTES_ALLOWING_ALL_PROPERTY = [
  "/dashboard",
  "/reservations",
  "/billing",
  "/reports",
];

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const currentUser = usePmsStore((s) => s.currentUser);
  const properties = usePmsStore((s) => s.properties);
  const reservations = usePmsStore((s) => s.reservations);
  const guests = usePmsStore((s) => s.guests);
  const rooms = usePmsStore((s) => s.rooms);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);
  const searchQuery = usePmsStore((s) => s.searchQuery);

  const setSelectedPropertyId = usePmsStore((s) => s.setSelectedPropertyId);
  const setSelectedStartDate = usePmsStore((s) => s.setSelectedStartDate);
  const setSearchQuery = usePmsStore((s) => s.setSearchQuery);
  const openNewBookingDrawer = usePmsStore((s) => s.openNewBookingDrawer);
  const resetDemo = usePmsStore((s) => s.resetDemo);
  const logout = usePmsStore((s) => s.logout);

  const [resetOpen, setResetOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const allowAllOption = ROUTES_ALLOWING_ALL_PROPERTY.some((r) =>
    pathname.startsWith(r)
  );
  const effectivePropertyValue =
    selectedPropertyId === "ALL" && !allowAllOption
      ? properties[0]?.id ?? "prop-khi"
      : selectedPropertyId;

  const endDate = addDaysToDate(selectedStartDate, DEMO_RANGE_DAYS - 1);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return reservations
      .filter((r) => {
        const guest = guests.find((g) => g.id === r.guestId);
        const room = rooms.find((rm) => rm.id === r.roomId);
        return (
          r.ref.toLowerCase().includes(q) ||
          (guest?.name.toLowerCase().includes(q) ?? false) ||
          (room?.number.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 6);
  }, [searchQuery, reservations, guests, rooms]);

  const handleResetConfirm = () => {
    resetDemo();
    toast({
      title: "Demo data reset",
      description: "Restored Karachi & Islamabad seed state.",
      type: "info",
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const canCreateBooking = currentUser?.role !== "Housekeeping";

  return (
    <>
      <header className="no-print flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-3">
          {/* Property Switcher */}
          <select
            aria-label="Select property"
            value={effectivePropertyValue}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0E9AA7] focus:outline-none"
          >
            {allowAllOption && <option value="ALL">All Properties</option>}
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.city} ({p.code})
              </option>
            ))}
          </select>

          {/* Date Range */}
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 md:flex">
            <input
              type="date"
              aria-label="Start date"
              value={selectedStartDate}
              onChange={(e) => {
                if (e.target.value) setSelectedStartDate(e.target.value);
              }}
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            />
            <span className="text-xs text-slate-400">
              → {formatDateShort(endDate)}
            </span>
          </div>

          {/* Global Search */}
          <div className="relative hidden lg:block">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, ref, room..."
              className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0E9AA7] focus:bg-white focus:outline-none"
            />
            {searchFocused && searchResults.length > 0 && (
              <div className="absolute left-0 top-10 z-50 w-72 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                {searchResults.map((res) => {
                  const guest = guests.find((g) => g.id === res.guestId);
                  const room = rooms.find((rm) => rm.id === res.roomId);
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onMouseDown={() => {
                        setSearchQuery("");
                        router.push(`/reservations/${res.id}`);
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {res.ref} — {guest?.name ?? "Guest"}
                        </div>
                        <div className="text-slate-500">
                          Room {room?.number} • {res.checkIn}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#0E9AA7]">
                        {res.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:inline-flex"
          >
            <Globe className="h-3.5 w-3.5 text-[#0E9AA7]" />
            Public Website
          </Link>
          <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 sm:inline-flex">
            Demo Data
          </span>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </Button>

          {canCreateBooking && (
            <Button
              size="sm"
              onClick={() =>
                openNewBookingDrawer({
                  propertyId:
                    effectivePropertyValue === "ALL"
                      ? properties[0]?.id
                      : effectivePropertyValue,
                  checkIn: selectedStartDate,
                  checkOut: addDaysToDate(selectedStartDate, 1),
                })
              }
            >
              <Plus className="h-4 w-4" />
              New Booking
            </Button>
          )}

          {currentUser && (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2.5">
              <div className="hidden text-right xl:block">
                <div className="text-xs font-medium text-slate-800">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#0E9AA7]">
                  {currentUser.role}
                </div>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 xl:hidden">
                <UserIcon className="h-4 w-4" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-4 w-4 text-slate-500" />
              </Button>
            </div>
          )}
        </div>
      </header>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset Demo Data?"
        description="This will restore Karachi (rooms 101, 102 with Demo Guest A) and Islamabad (rooms 201-203), reset tax settings to Sample tax 10%, and clear channel logs."
        confirmLabel="Reset Demo"
        variant="danger"
        onConfirm={handleResetConfirm}
      />
    </>
  );
}
