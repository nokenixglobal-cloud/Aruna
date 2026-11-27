//======================================================
// apps\web\shared\unit-features\pengaturan\hooks\useUnitSettings.ts
//======================================================

"use client";

import { useMemo } from "react";
import type { DashboardMenu } from "@/app/dashboard/_core/types";
import { buildSettingsMenus, findSettingsMenu } from "../services/pengaturan.service";
import type { UnitSettingsContext, UnitSettingsMenus } from "../types/pengaturan.types";

/* =====================================================
 * PROPS
 * ===================================================== */

interface UseUnitSettingsProps {
  unitId: string;

  /*
   * Menu aktif yang sudah diperoleh dari
   * workspace/menu system.
   */
  activeMenus: DashboardMenu[];

  /*
   * Kode bidang usaha unit aktif.
   */
  businessTypeCode?: string | null;
}

/* =====================================================
 * HOOK
 * ===================================================== */

export default function useUnitSettings({
  unitId,
  activeMenus,
  businessTypeCode = null,
}: UseUnitSettingsProps) {

  /* ===================================================
   * SETTINGS MENUS
   *
   * Alur:
   *
   * activeMenus
   *     ↓
   * Pengaturan LEVEL 2
   *     ↓
   * children LEVEL 3
   *     ↓
   * filter active
   *     ↓
   * sort order_number
   * =================================================== */

  const menus =
    useMemo<UnitSettingsMenus>(
      () => {

        if (
          !Array.isArray(activeMenus) ||
          activeMenus.length === 0
        ) {
          return [];
        }

        return buildSettingsMenus(
          activeMenus,
        );

      },
      [
        activeMenus,
      ],
    );

  /* ===================================================
   * SETTINGS CONTEXT
   * =================================================== */

  const context =
    useMemo<UnitSettingsContext>(
      () => {

        /* =============================================
         * FIND SETTINGS LEVEL 2
         *
         * Menggunakan resolver yang sama dengan
         * page/service agar tidak terjadi perbedaan
         * pencarian menu Pengaturan.
         * ============================================= */

        const settingsMenu =
          findSettingsMenu(
            Array.isArray(activeMenus)
              ? activeMenus
              : [],
          );

        /* =============================================
         * FIND ROOT BUSINESS MENU
         *
         * Root bidang usaha dicari berdasarkan:
         *
         * - menu.key
         * - menu.module
         *
         * sesuai businessTypeCode aktif.
         * ============================================= */

        const normalizedBusinessType =
          businessTypeCode
            ?.trim()
            .toLowerCase() ?? "";

        const rootMenu =
          normalizedBusinessType
            ? (
                activeMenus.find(
                  (menu) => {

                    const key =
                      menu.key
                        ?.trim()
                        .toLowerCase() ?? "";

                    const module =
                      menu.module
                        ?.trim()
                        .toLowerCase() ?? "";

                    return (
                      key ===
                        normalizedBusinessType ||
                      module ===
                        normalizedBusinessType
                    );

                  },
                ) ?? null
              )
            : null;

        return {
          unitId,
          businessTypeCode,
          rootMenu,
          settingsMenu,
          menus,
        };

      },
      [
        activeMenus,
        businessTypeCode,
        menus,
        unitId,
      ],
    );

  /* ===================================================
   * RETURN
   * =================================================== */

  return {

    /*
     * Menu Level 3 di bawah
     * Pengaturan Level 2.
     */
    menus,

    /*
     * Context lengkap.
     */
    context,

    /*
     * Menu Pengaturan Level 2.
     */
    settingsMenu:
      context.settingsMenu,

    /*
     * Root menu bidang usaha.
     */
    rootMenu:
      context.rootMenu,

    /*
     * Kode bidang usaha.
     */
    businessTypeCode:
      context.businessTypeCode,

    /*
     * Unit aktif.
     */
    unitId:
      context.unitId,

    /*
     * Status.
     */
    hasMenus:
      menus.length > 0,

    isEmpty:
      menus.length === 0,
  };
}