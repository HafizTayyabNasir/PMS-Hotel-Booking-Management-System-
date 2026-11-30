"use client";

import React, { Suspense, useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { canAccessRoute, getDefaultRouteForRole } from "@/lib/rbac";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { NewBookingDrawer } from "@/components/booking/new-booking-drawer";
import { useToast } from "@/components/ui/toast";

const emptySubscribe = () => () => {};

function AppShellInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const currentUser = usePmsStore((s) => s.currentUser);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    if (!canAccessRoute(currentUser.role, pathname)) {
      toast({
        title: "Access restricted",
        description: `${currentUser.role} role cannot access ${pathname}.`,
        type: "error",
      });
      router.replace(getDefaultRouteForRole(currentUser.role));
    }
  }, [hydrated, currentUser, pathname, router, toast]);

  if (!hydrated || !currentUser || !canAccessRoute(currentUser.role, pathname)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="text-sm text-slate-500">Loading workspace...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar role={currentUser.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
      <NewBookingDrawer />
    </div>
  );
}

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
          <div className="text-sm text-slate-500">Loading workspace...</div>
        </div>
      }
    >
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
