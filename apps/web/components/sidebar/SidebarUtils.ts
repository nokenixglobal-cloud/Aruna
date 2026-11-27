//======================================================
// apps/web/components/sidebar/SidebarUtils.ts
//======================================================

import type {
  SidebarMenuItem,
} from "./types";


/* =====================================================
   NORMALIZE MODULE
===================================================== */

export function normalizeModule(
  module?: string,
) {
  return module
    ?.toLowerCase()
    .replace(/\_/g, "-")
    .trim();
}


/* =====================================================
   SIDEBAR ROOT MENUS
===================================================== */

/**
 * Menu utama sidebar berasal dari DB.
 *
 * Yang ditampilkan:
 *
 * - menu root
 * - level 0
 * - visible
 * - active
 *
 * Child / feature tidak ditampilkan
 * sebagai menu utama sidebar.
 *
 * Contoh:
 *
 * Dashboard
 * Aset & Fasilitas
 * Keuangan
 * Laporan
 * Company Profile
 * Pengaturan
 *
 * Semua ditentukan oleh DB/API.
 */

export function getSidebarRootMenus(
  menus: SidebarMenuItem[],
) {
  return menus.filter(
    (menu) =>
      !menu.parent_id &&
      menu.level === 0 &&
      menu.is_visible !== false &&
      menu.is_active !== false,
  );
}


/* =====================================================
   BUILD ROUTE
===================================================== */

/**
 * ADMIN
 *
 * /dashboard/master/{module}
 *
 *
 * TENANT
 *
 * menggunakan route dari DB.
 *
 * Jika route membutuhkan unit:
 *
 * :unitId
 * :unitUuid
 *
 * akan diganti dengan UUID unit aktif.
 */

export function buildRoute(
  route: string,
  options: {
    isAdminMode?: boolean | null;
    unitUuid?: string;
    module?: string;
  },
) {

  const {
    isAdminMode,
    unitUuid,
    module,
  } = options;


  /* ===================================================
     ADMIN
  =================================================== */

  if (isAdminMode) {
    return module
      ? `/dashboard/master/${module}`
      : route;
  }


  /* ===================================================
     INVALID ROUTE
  =================================================== */

  if (!route) {
    return "/";
  }


  /* ===================================================
     ROUTE TIDAK MEMBUTUHKAN UNIT
  =================================================== */

  if (
    !route.includes(":unitId") &&
    !route.includes(":unitUuid") &&
    !route.includes(":contextUuid")
  ) {
    return route;
  }


  /* ===================================================
     ROUTE MEMBUTUHKAN UNIT
     TAPI UNIT BELUM TERSEDIA
  =================================================== */

  if (!unitUuid) {
    return route;
  }


  /* ===================================================
     INJECT UUID UNIT
  =================================================== */

  return route
    .replace(
      ":contextUuid",
      unitUuid,
    )
    .replace(
      ":unitId",
      unitUuid,
    )
    .replace(
      ":unitUuid",
      unitUuid,
    );
}
