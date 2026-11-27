//======================================================
// apps\web\shared\unit-features\pengaturan\utils\pengaturan.utils.ts
//======================================================

import type {
  DashboardMenu,
} from "@/app/dashboard/_core/types";

import type {
  UnitSettingsMenus,
} from "../types/pengaturan.types";

/* =====================================================
 * NORMALIZE ROUTE
 * ===================================================== */

export function normalizeSettingsRoute(
  route?: string | null,
): string {
  if (!route) {
    return "";
  }

  const value =
    route.trim();

  if (!value) {
    return "";
  }

  return value.startsWith("/")
    ? value
    : `/${value}`;
}

/* =====================================================
 * GET SETTINGS MENU ROUTE
 *
 * Route database dapat berbentuk:
 *
 * /dashboard/:contextUuid/pengaturan/gudang
 *
 * /dashboard/:unitUuid/pengaturan/gudang
 *
 * atau:
 *
 * pengaturan/gudang
 *
 * Dynamic parameter akan diganti
 * dengan UUID unit aktif.
 * ===================================================== */

export function getSettingsMenuRoute(
  menu: DashboardMenu,
  unitId?: string,
): string {
  const menuData =
    menu as DashboardMenu & {
      href?: string | null;
      path?: string | null;
      route?: string | null;
      url?: string | null;
    };

  let route =
    menuData.href ??
    menuData.path ??
    menuData.route ??
    menuData.url ??
    "";

  if (!route) {
    return "";
  }

  /* ===================================================
   * REPLACE DYNAMIC CONTEXT / UNIT PARAMETER
   *
   * :contextUuid
   * [contextUuid]
   * :unitUuid
   * [unitUuid]
   * :unitId
   * [unitId]
   * =================================================== */

  if (unitId) {
    route =
      route.replace(
        /:contextUuid\b/g,
        unitId,
      );

    route =
      route.replace(
        /\[contextUuid\]/g,
        unitId,
      );

    route =
      route.replace(
        /:unitUuid\b/g,
        unitId,
      );

    route =
      route.replace(
        /\[unitUuid\]/g,
        unitId,
      );

    route =
      route.replace(
        /:unitId\b/g,
        unitId,
      );

    route =
      route.replace(
        /\[unitId\]/g,
        unitId,
      );
  }

  return normalizeSettingsRoute(
    route,
  );
}

/* =====================================================
 * FILTER ACTIVE SETTINGS MENUS
 *
 * false     → tidak ditampilkan
 * true      → ditampilkan
 * undefined → dianggap aktif
 * ===================================================== */

export function filterSettingsMenus(
  menus: UnitSettingsMenus,
): UnitSettingsMenus {
  if (!Array.isArray(menus)) {
    return [];
  }

  return menus.filter(
    (menu) =>
      menu.is_active !== false,
  );
}

/* =====================================================
 * SORT SETTINGS MENUS
 *
 * Mengikuti order_number dari database.
 * ===================================================== */

export function sortSettingsMenus(
  menus: UnitSettingsMenus,
): UnitSettingsMenus {
  if (!Array.isArray(menus)) {
    return [];
  }

  return [
    ...menus,
  ].sort(
    (a, b) =>
      (a.order_number ?? 0) -
      (b.order_number ?? 0),
  );
}

/* =====================================================
 * PREPARE SETTINGS MENUS
 *
 * Flow:
 *
 * menus
 *   ↓
 * filter active
 *   ↓
 * sort order_number
 *   ↓
 * return
 * ===================================================== */

export function prepareSettingsMenus(
  menus: UnitSettingsMenus,
): UnitSettingsMenus {
  const activeMenus =
    filterSettingsMenus(
      menus,
    );

  return sortSettingsMenus(
    activeMenus,
  );
}

/* =====================================================
 * FIND MENU BY KEY
 * ===================================================== */

export function findSettingsMenuByKey(
  menus: UnitSettingsMenus,
  key: string,
): DashboardMenu | null {
  if (
    !Array.isArray(menus) ||
    !key
  ) {
    return null;
  }

  const normalizedKey =
    key
      .trim()
      .toLowerCase();

  if (!normalizedKey) {
    return null;
  }

  return (
    menus.find(
      (menu) =>
        menu.key
          ?.trim()
          .toLowerCase() ===
        normalizedKey,
    ) ??
    null
  );
}

