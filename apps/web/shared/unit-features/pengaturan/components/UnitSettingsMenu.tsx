//======================================================
// apps\web\shared\unit-features\pengaturan\components\UnitSettingsMenu.tsx
//======================================================

"use client";

import { Settings2 } from "lucide-react";
import SettingsMenuCard from "./SettingsMenuCard";
import { getSettingsMenuRoute } from "../utils/pengaturan.utils";
import type { DashboardMenu } from "@/app/dashboard/_core/types";

/* =====================================================
 * PROPS
 * ===================================================== */

interface UnitSettingsMenuProps {
  unitId: string;
  menus: DashboardMenu[];
}

/* =====================================================
 * COMPONENT
 * ===================================================== */

export default function UnitSettingsMenu({
  unitId,
  menus,
}: UnitSettingsMenuProps) {

  /* ===================================================
   * INVALID UNIT
   * =================================================== */

  if (!unitId) {
    return null;
  }

  /* ===================================================
   * SETTINGS MENUS
   *
   * Menu sudah diproses oleh:
   *
   * buildSettingsMenus()
   *
   * di UnitSettingsPage.
   *
   * Karena itu component ini hanya bertugas
   * menampilkan menu.
   * =================================================== */

  const settingsMenus =
    Array.isArray(menus)
      ? menus
      : [];

  /* ===================================================
   * RENDER
   * =================================================== */

  return (
    <div
      className="
        w-full
      "
    >

      {/* =================================================
          EMPTY STATE
      ================================================= */}

      {settingsMenus.length === 0 ? (

        <div
          className="
            rounded-2xl
            border
            border-dashed
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-6
            py-12
            text-center
          "
        >

          <Settings2
            size={32}
            className="
              mx-auto
              text-[var(--text-soft)]
            "
          />

          <p
            className="
              mt-3
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Belum ada pengaturan
          </p>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Menu pengaturan untuk bidang usaha
            ini belum tersedia.
          </p>

        </div>

      ) : (

        /* =================================================
           GRID MENU
        ================================================= */

        <div
          className="
            grid
            w-full
            grid-cols-1
            gap-4
            sm:grid-cols-2
            xl:grid-cols-3
          "
        >

          {settingsMenus.map(
            (menu) => {

              /* =========================================
               * RESOLVE ROUTE
               *
               * Route berasal dari data menu.
               *
               * Mendukung:
               *
               * - href
               * - path
               * - route
               * - url
               * - :unitUuid
               * - :unitId
               * - [unitUuid]
               * - [unitId]
               * ========================================= */

              const href =
                getSettingsMenuRoute(
                  menu,
                  unitId,
                );

              /*
               * Menu tanpa route tidak ditampilkan
               * sebagai link yang tidak valid.
               */

              if (!href) {
                return null;
              }

              return (
                <SettingsMenuCard
                  key={String(menu.id)}
                  menu={menu}
                  href={href}
                />
              );
            },
          )}

        </div>
      )}

    </div>
  );
}

