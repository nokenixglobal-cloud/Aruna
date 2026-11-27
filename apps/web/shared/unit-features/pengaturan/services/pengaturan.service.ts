//======================================================
// apps\web\shared\unit-features\pengaturan\services\pengaturan.service.ts
//======================================================

import type {
  DashboardMenu,
} from "@/app/dashboard/_core/types";

import type {
  UnitSettingsMenus,
} from "../types/pengaturan.types";

import {
  prepareSettingsMenus,
} from "../utils/pengaturan.utils";

/* =====================================================
 * FIND SETTINGS MENU
 *
 * Mencari menu "Pengaturan Unit" LEVEL 2.
 *
 * Struktur:
 *
 * Level 1
 * └── Bidang Usaha
 *     └── Pengaturan Unit       ← TARGET
 *         ├── Submenu A         ← Level 3
 *         ├── Submenu B         ← Level 3
 *         └── Submenu C         ← Level 3
 *
 * Pencarian dilakukan secara recursive.
 * ===================================================== */

export function findSettingsMenu(
  menus: DashboardMenu[],
): DashboardMenu | null {

  if (!Array.isArray(menus)) {
    return null;
  }

  const walk = (
    nodes: DashboardMenu[],
  ): DashboardMenu | null => {

    for (const menu of nodes) {

      const key =
        menu.key
          ?.trim()
          .toLowerCase() ?? "";

      if (
        Number(menu.level) === 2 &&
        key === "unit-konfigurasi"
      ) {
        return menu;
      }

      if (
        Array.isArray(menu.children) &&
        menu.children.length > 0
      ) {
        const found =
          walk(menu.children);

        if (found) {
          return found;
        }
      }
    }

    return null;
  };

  return walk(menus);
}

/* =====================================================
 * GET SETTINGS MENUS
 *
 * Mengambil CHILD langsung dari:
 *
 * Pengaturan Unit LEVEL 2
 *
 * Tidak mengambil descendant lebih dalam.
 * ===================================================== */

export function getSettingsMenus(
  menus: DashboardMenu[],
): UnitSettingsMenus {

  const settingsMenu =
    findSettingsMenu(menus);

  if (!settingsMenu) {
    return [];
  }

  if (
    !Array.isArray(
      settingsMenu.children,
    )
  ) {
    return [];
  }

  return settingsMenu.children;
}

/* =====================================================
 * BUILD SETTINGS MENUS
 *
 * Flow:
 *
 * activeMenus
 *     ↓
 * find Pengaturan Unit LEVEL 2
 *     ↓
 * ambil children LEVEL 3
 *     ↓
 * filter active
 *     ↓
 * sort order_number
 *     ↓
 * return
 *
 * Filter dan sort menggunakan utility
 * prepareSettingsMenus() agar tidak duplikat.
 * ===================================================== */

export function buildSettingsMenus(
  menus: DashboardMenu[],
): UnitSettingsMenus {

  if (!Array.isArray(menus)) {
    return [];
  }

  const settingsMenus =
    getSettingsMenus(
      menus,
    );

  return prepareSettingsMenus(
    settingsMenus,
  );
}

