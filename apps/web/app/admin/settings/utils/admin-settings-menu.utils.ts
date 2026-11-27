import type { AdminSettingsMenuNode } from "../types/admin-settings.types";

export function normalizeAdminRoute(route?: string | null): string {
  return String(route ?? "").trim().replace(/\/+$/, "");
}

export function hasAdminMenuRoute(menus: AdminSettingsMenuNode[], targetRoute: string): boolean {
  const target = normalizeAdminRoute(targetRoute);
  return menus.some((menu) =>
    normalizeAdminRoute(menu.route) === target || hasAdminMenuRoute(menu.children ?? [], target),
  );
}
