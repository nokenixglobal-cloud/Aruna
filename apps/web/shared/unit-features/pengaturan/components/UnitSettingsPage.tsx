//==========================================================================
// apps\web\shared\unit-features\pengaturan\components\UnitSettingsPage.tsx
//==========================================================================

"use client";

import { useContext, useMemo } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import UnitSettingsMenu from "./UnitSettingsMenu";
import { buildSettingsMenus, findSettingsMenu } from "../services/pengaturan.service";
import type { DashboardMenu } from "@/app/dashboard/_core/types";
import { DashboardContext } from "@/app/dashboard/_core/DashboardContext";

/* =====================================================
 * PROPS
 * ===================================================== */

interface UnitSettingsPageProps {
  unitUuid: string;
}

/* =====================================================
 * PAGE
 * ===================================================== */

export default function UnitSettingsPage({
  unitUuid,
}: UnitSettingsPageProps) {

  const {
    loading,
    activeUnit,
    activeMenus,
  } = useContext(
    DashboardContext,
  );

  const normalizedUnitUuid =
    String(
      unitUuid ?? "",
    ).trim();

  /* ===================================================
   * VALID ACTIVE UNIT
   *
   * URL:
   *
   * /dashboard/{contextUuid}/pengaturan
   *
   * contextUuid pada route merupakan UUID
   * dari unit aktif.
   *
   * Cocokkan dengan unit_uuid jika tersedia.
   * Fallback ke id untuk kompatibilitas.
   * =================================================== */

  const currentUnit =
    useMemo(
      () => {

        if (!normalizedUnitUuid) {
          return null;
        }

        if (!activeUnit) {
          return null;
        }

        const unitData =
          activeUnit as typeof activeUnit & {
            unit_uuid?: string | null;
          };

        const activeUnitUuid =
          unitData.unit_uuid
            ? String(
                unitData.unit_uuid,
              ).trim()
            : "";

        const activeUnitId =
          activeUnit.id
            ? String(
                activeUnit.id,
              ).trim()
            : "";

        const matches =
          activeUnitUuid ===
            normalizedUnitUuid ||
          activeUnitId ===
            normalizedUnitUuid;

        if (!matches) {
          return null;
        }

        return activeUnit;

      },
      [
        activeUnit,
        normalizedUnitUuid,
      ],
    );

  /* ===================================================
   * ACTIVE MENUS
   * =================================================== */

  const menus =
    useMemo<DashboardMenu[]>(
      () => {

        if (
          !Array.isArray(activeMenus)
        ) {
          return [];
        }

        return activeMenus;

      },
      [
        activeMenus,
      ],
    );

  /* ===================================================
   * FIND PENGATURAN LEVEL 2
   * =================================================== */

  const settingsMenu =
    useMemo(
      () => {

        if (!currentUnit) {
          return null;
        }

        return findSettingsMenu(
          menus,
        );

      },
      [
        currentUnit,
        menus,
      ],
    );

  /* ===================================================
   * BUILD SETTINGS MENUS
   *
   * Pengaturan Level 2
   *     ↓
   * Children Level 3
   *     ↓
   * Filter active
   *     ↓
   * Sort order_number
   * =================================================== */

  const settingsMenus =
    useMemo(
      () => {

        if (!settingsMenu) {
          return [];
        }

        return buildSettingsMenus(
          menus,
        );

      },
      [
        menus,
        settingsMenu,
      ],
    );

  /* ===================================================
   * INVALID UNIT
   * =================================================== */

  if (!normalizedUnitUuid) {
    return null;
  }

  /* ===================================================
   * LOADING
   * =================================================== */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-[300px]
          items-center
          justify-center
          px-4
        "
      >
        <div
          className="
            text-sm
            text-[var(--text-soft)]
          "
        >
          Memuat pengaturan...
        </div>
      </div>
    );
  }

  /* ===================================================
   * ACTIVE UNIT BELUM SESUAI
   * =================================================== */

  if (!currentUnit) {
    return (
      <div
        className="
          px-4
          py-12
          text-center
        "
      >
        <p
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Memuat unit usaha...
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Sedang menyesuaikan konfigurasi
          dengan unit usaha yang dipilih.
        </p>
      </div>
    );
  }

  /* ===================================================
   * PENGATURAN LEVEL 2 TIDAK ADA
   * =================================================== */

  if (!settingsMenu) {
    return (
      <div
        className="
          px-4
          py-12
          text-center
        "
      >
        <p
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Pengaturan tidak tersedia
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Menu Pengaturan belum tersedia
          untuk bidang usaha ini.
        </p>
      </div>
    );
  }

  /* ===================================================
   * RENDER
   * =================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
      "
    >
      <PageHeader
        className="mt-6"
      />

      <UnitSettingsMenu
        unitId={normalizedUnitUuid}
        menus={settingsMenus}
      />
    </div>
  );
}
