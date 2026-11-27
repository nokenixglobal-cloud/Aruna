//=======================================
// apps\web\workspace\utils\menu-utils.ts
//=======================================

import {
  LayoutDashboard,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import {
  ICON_MAP,
} from "./icon-map";

/* =====================================================
   NORMALIZE MENU KEY
===================================================== */

export function normalizeMenuKey(
  key?: string | null,
): string {
  if (!key) {
    return "";
  }

  return key
    .split(".")
    .pop()
    ?.toLowerCase()
    .replace(/_/g, "-")
    .trim() ?? "";
}

/* =====================================================
   GET MENU ICON
===================================================== */

export function getMenuIcon(
  key?: string | null,
): LucideIcon {
  if (!key) {
    return LayoutDashboard;
  }

  const normalized =
    normalizeMenuKey(key);

  return (
    ICON_MAP[normalized] ??
    ICON_MAP[key.toLowerCase()] ??
    LayoutDashboard
  );
}
