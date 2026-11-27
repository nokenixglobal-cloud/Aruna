//==============================================================================
// apps\web\lib\menu\find-menu.ts
//==============================================================================

import type {
  DashboardMenu,
} from "@/app/dashboard/_core/types";


//==============================================================================
// NORMALIZE ROUTE
//==============================================================================

function normalizeRoute(
  route: string,
): string {
  if (!route) {
    return "/";
  }

  return route
    .replace(
      /\/+/g,
      "/",
    )
    .replace(
      /\/$/,
      "",
    ) || "/";
}


//==============================================================================
// MATCH ROUTE
//
// Mendukung:
//
// Exact:
//   /dashboard/customer
//
// Dynamic:
//   /dashboard/:unitUuid/customer
//
// Actual pathname:
//   /dashboard/abc-123/customer
//
// Dynamic parameter:
//
//   :unitUuid
//   :id
//   :slug
//   :anything
//
// Semua parameter ":" dianggap sebagai
// satu segment URL.
//==============================================================================

function routeMatches(
  menuRoute: string,
  pathname: string,
): boolean {

  const normalizedMenuRoute =
    normalizeRoute(
      menuRoute,
    );

  const normalizedPathname =
    normalizeRoute(
      pathname,
    );


  //============================================================
  // EXACT MATCH
  //============================================================

  if (
    normalizedMenuRoute ===
    normalizedPathname
  ) {
    return true;
  }


  //============================================================
  // SEGMENT MATCH
  //============================================================

  const menuSegments =
    normalizedMenuRoute
      .split("/")
      .filter(Boolean);

  const pathSegments =
    normalizedPathname
      .split("/")
      .filter(Boolean);


  // Jumlah segment harus sama.
  if (
    menuSegments.length !==
    pathSegments.length
  ) {
    return false;
  }


  //============================================================
  // COMPARE SEGMENTS
  //============================================================

  return menuSegments.every(
    (
      menuSegment,
      index,
    ) => {

      const pathSegment =
        pathSegments[index];


      // Dynamic parameter.
      //
      // Contoh:
      // :unitUuid
      // :id
      // :slug

      if (
        menuSegment.startsWith(
          ":",
        )
      ) {
        return Boolean(
          pathSegment,
        );
      }


      // Static segment harus
      // sama persis.

      return (
        menuSegment ===
        pathSegment
      );
    },
  );
}


//==============================================================================
// FIND MENU BY ROUTE
//
// Mencari menu aktif berdasarkan pathname.
//
// Sumber:
// - sidebarMenus (company)
// - activeMenus (unit)
//
// Menu tree:
// parent
//   └── children
//
// Mendukung dynamic route:
//
// /dashboard/:unitUuid/customer
//
// yang akan cocok dengan:
//
// /dashboard/xxxxxxxx/customer
//
//==============================================================================

export function findMenuByRoute(
  menus: DashboardMenu[],
  pathname: string,
): DashboardMenu | null {

  for (const menu of menus) {

    //============================================================
    // MATCH ROUTE
    //============================================================

    if (
      menu.route &&
      routeMatches(
        menu.route,
        pathname,
      )
    ) {
      return menu;
    }


    //============================================================
    // SEARCH CHILDREN
    //============================================================

    if (
      Array.isArray(
        menu.children,
      ) &&
      menu.children.length > 0
    ) {

      const found =
        findMenuByRoute(
          menu.children,
          pathname,
        );


      if (found) {
        return found;
      }
    }
  }


  return null;
}

