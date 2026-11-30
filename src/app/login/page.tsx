"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, KeyRound, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { getDefaultRouteForRole } from "@/lib/rbac";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

const DEMO_ROLES: {
  role: UserRole;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: "Owner",
    label: "Owner",
    desc: "Full access + user roles",
    icon: ShieldCheck,
  },
  {
    role: "Manager",
    label: "Manager",
    desc: "Operations, rates & reports",
    icon: Building2,
  },
  {
    role: "FrontDesk",
    label: "Front Desk",
    desc: "Calendar, check-in & billing",
    icon: UserCheck,
  },
  {
    role: "Housekeeping",
    label: "Housekeeping",
    desc: "Room status board only",
    icon: Sparkles,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const loginAsRole = usePmsStore((s) => s.loginAsRole);
  const loginWithEmail = usePmsStore((s) => s.loginWithEmail);

  const [email, setEmail] = useState("owner@paramount-demo.local");
  const [password, setPassword] = useState("demo-password");

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = loginWithEmail(email);
    toast({
      title: `Signed in as ${user.name}`,
      description: `Role: ${user.role} (Demo mode)`,
      type: "success",
    });
    router.push(getDefaultRouteForRole(user.role));
  };

  const handleQuickDemo = (role: UserRole) => {
    const user = loginAsRole(role);
    toast({
      title: `Signed in as ${user.name}`,
      description: `Role: ${user.role}`,
      type: "success",
    });
    router.push(getDefaultRouteForRole(user.role));
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F1F3D] text-white">
            <Building2 className="h-5 w-5 text-[#0E9AA7]" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Paramount PMS
            </h1>
            <p className="text-xs text-slate-500">
              Paramount Hospitality Group — Demo Environment
            </p>
          </div>
        </div>

        <form onSubmit={handleFormLogin} className="mt-6 space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@paramount-demo.local"
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <Button type="submit" className="w-full" size="lg">
            <KeyRound className="h-4 w-4" />
            Sign in
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quick Demo Login
            </span>
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-[#0E9AA7]">
              No real auth
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {DEMO_ROLES.map(({ role, label, desc, icon: Icon }) => (
              <button
                key={role}
                type="button"
                onClick={() => handleQuickDemo(role)}
                className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-left transition-colors hover:border-[#0E9AA7] hover:bg-teal-50/40 cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <Icon className="h-4 w-4 text-[#0E9AA7]" />
                  {label}
                </div>
                <span className="mt-0.5 text-[11px] text-slate-500">
                  {desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4 text-xs">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-[#0E9AA7] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Hotel Website
        </Link>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">
        Demo data only — Karachi & Islamabad properties. Stored locally in your
        browser.
      </p>
    </div>
  );
}
