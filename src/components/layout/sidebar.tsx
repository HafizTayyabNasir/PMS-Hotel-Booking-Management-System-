"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BedDouble,
  Building2,
  CalendarDays,
  CreditCard,
  DoorOpen,
  LayoutDashboard,
  Link2,
  ListChecks,
  Settings,
  Sparkles,
  Tag,
  Users,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/format";
import { canAccessRoute } from "@/lib/rbac";
import { usePmsStore } from "@/lib/store/usePmsStore";
import type { UserRole } from "@/lib/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CORE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Room Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Reservations", href: "/reservations", icon: ListChecks },
  { label: "Front Desk", href: "/front-desk", icon: DoorOpen },
  { label: "Housekeeping", href: "/housekeeping", icon: Sparkles },
  { label: "Guests", href: "/guests", icon: Users },
  { label: "Billing", href: "/billing", icon: CreditCard },
  { label: "Rates", href: "/rates", icon: Tag },
  { label: "Channel Manager", href: "/channel-manager", icon: Link2 },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

const ADDONS_NAV: NavItem[] = [
  { label: "Future Add-ons", href: "/addons", icon: Wand2 },
];

export function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const propertiesCount = usePmsStore((s) => s.properties.length);
  const roomsCount = usePmsStore((s) => s.rooms.length);

  const visibleCore = CORE_NAV.filter((item) => canAccessRoute(role, item.href));
  const visibleAddons = ADDONS_NAV.filter((item) =>
    canAccessRoute(role, item.href)
  );

  return (
    <aside className="no-print flex w-60 shrink-0 flex-col bg-[#0F1F3D] text-slate-200">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E9AA7]/20 text-[#0E9AA7]">
          <Building2 className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight text-white">
            Paramount PMS
          </div>
          <div className="text-[11px] text-slate-400">Hospitality Group</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Operations
        </div>
        {visibleCore.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[#0E9AA7] text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {visibleAddons.length > 0 && (
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Future Add-ons
            </div>
            {visibleAddons.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#0E9AA7] text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <BedDouble className="h-3.5 w-3.5 text-[#0E9AA7]" />
          <span>
            {propertiesCount} Properties • {roomsCount} Units
          </span>
        </div>
      </div>
    </aside>
  );
}
