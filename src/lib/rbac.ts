import type { UserRole } from "./types";

export const ALL_NAV_ROUTES = [
  "/dashboard",
  "/calendar",
  "/reservations",
  "/front-desk",
  "/housekeeping",
  "/guests",
  "/billing",
  "/rates",
  "/channel-manager",
  "/reports",
  "/settings",
  "/addons",
] as const;

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "Owner":
    case "Manager":
      return "/dashboard";
    case "FrontDesk":
      return "/calendar";
    case "Housekeeping":
      return "/housekeeping";
  }
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (role === "Owner" || role === "Manager") {
    return true;
  }

  if (role === "FrontDesk") {
    const allowedPrefixes = [
      "/calendar",
      "/reservations",
      "/front-desk",
      "/guests",
      "/billing",
    ];
    return allowedPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  }

  if (role === "Housekeeping") {
    return (
      pathname === "/housekeeping" || pathname.startsWith("/housekeeping/")
    );
  }

  return false;
}

export function canManageUsers(role: UserRole): boolean {
  return role === "Owner";
}
