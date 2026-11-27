import type { AdminSettingsMenuNode } from "../types/admin-settings.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

export async function getAuthorizedAdminMenuTree(): Promise<AdminSettingsMenuNode[]> {
  const response = await fetch(`${API_URL}/menus/system-sidebar`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Menu izin tidak dapat diperiksa.");
  const payload: unknown = await response.json();
  return Array.isArray(payload) ? payload as AdminSettingsMenuNode[] : [];
}
