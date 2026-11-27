//======================================================
// apps\web\shared\unit-features\pengaturan\types\pengaturan.types.ts
//======================================================

import type {
  DashboardMenu,
} from "@/app/dashboard/_core/types";

/* =====================================================
 * SETTINGS MENU ITEM
 *
 * Menu child dari menu "Pengaturan".
 *
 * Kita menggunakan DashboardMenu yang sudah dipakai
 * oleh sistem workspace/menu utama.
 * ===================================================== */

export type UnitSettingsMenuItem =
  DashboardMenu;

/* =====================================================
 * SETTINGS MENU LIST
 * ===================================================== */

export type UnitSettingsMenus =
  UnitSettingsMenuItem[];

/* =====================================================
 * SETTINGS CONTEXT
 * ===================================================== */

export interface UnitSettingsContext {
  unitId: string;

  /*
   * Kode bidang usaha unit aktif.
   *
   * Contoh:
   * retail
   * cafe
   * resto
   */
  businessTypeCode:
    | string
    | null;

  /*
   * Menu root bidang usaha.
   */
  rootMenu:
    | DashboardMenu
    | null;

  /*
   * Menu Pengaturan.
   */
  settingsMenu:
    | DashboardMenu
    | null;

  /*
   * Child menu Pengaturan.
   */
  menus:
    UnitSettingsMenus;
}