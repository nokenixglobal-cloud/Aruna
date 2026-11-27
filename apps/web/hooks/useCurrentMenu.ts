//==============================================================================
// apps\web\hooks\useCurrentMenu.ts
//==============================================================================

"use client";

import {
  usePathname,
} from "next/navigation";

import {
  useMemo,
} from "react";

import {
  useDashboard,
} from "@/app/dashboard/_core/useDashboard";

import {
  findMenuByRoute,
} from "@/lib/menu/find-menu";

import {
  useSystemMenus,
} from "@/hooks/useSystemMenus";

//==============================================================================
// HOOK
//
// Mengambil metadata menu aktif berdasarkan route sekarang.
//
// Sumber:
//
// /admin/*
//   → systemMenus
//
// /dashboard/*
//   → sidebarMenus + activeMenus
//
// Logika Company dan Unit tetap dipertahankan.
//==============================================================================

export function useCurrentMenu() {

  const pathname =
    usePathname();

  /*
   * Dashboard context tetap dipanggil
   * secara unconditional agar tidak melanggar
   * Rules of Hooks.
   *
   * Pada /admin, nilainya tidak digunakan
   * untuk mencari System Menu.
   */
  const {
    sidebarMenus,
    activeMenus,
  } = useDashboard();

  /*
   * System Menu hanya digunakan oleh
   * route /admin.
   */
  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith(
      "/admin/",
    );

  const {
    menus: systemMenus,
  } = useSystemMenus(isAdminRoute);

  const currentMenu =
    useMemo(() => {

      /* =================================================
         SYSTEM / ADMIN
         
         Hanya berlaku untuk:
         
         /admin
         /admin/*
         
         Company dan Unit tidak masuk ke sini.
      ================================================= */

      if (isAdminRoute) {

        const systemMenu =
          findMenuByRoute(
            systemMenus,
            pathname,
          );

        if (systemMenu) {
          return systemMenu;
        }

        /*
         * Beberapa route menu System mungkin
         * disimpan tanpa prefix /admin.
         *
         * Contoh:
         *
         * DB:
         * /konfigurasi/product-units
         *
         * Actual:
         * /admin/konfigurasi/product-units
         *
         * Coba cocokkan route setelah
         * prefix /admin dihilangkan.
         */
        const adminSegments =
          pathname
            .split("/")
            .filter(Boolean);

        const normalizedAdminRoute =
          `/${adminSegments
            .slice(1)
            .join("/")}`;

        const adminMenu =
          findMenuByRoute(
            systemMenus,
            normalizedAdminRoute,
          );

        if (adminMenu) {
          return adminMenu;
        }

        return undefined;
      }

      /* =================================================
         COMPANY + UNIT
         
         LOGIKA LAMA TETAP.
      ================================================= */

      const menus = [
        ...sidebarMenus,
        ...activeMenus,
      ];

      /* =================================================
         1. NORMAL ROUTE MATCH
      ================================================= */

      const directMenu =
        findMenuByRoute(
          menus,
          pathname,
        );

      if (directMenu) {
        return directMenu;
      }

      /* =================================================
         2. UNIT ROUTE MATCH
      ================================================= */

      const segments =
        pathname
          .split("/")
          .filter(Boolean);

      if (
        segments.length <
        3
      ) {
        return undefined;
      }

      if (
        segments[0] !==
        "dashboard"
      ) {
        return undefined;
      }

      const unitRoute =
        `/${segments
          .slice(2)
          .join("/")}`;

      /* =================================================
         3. MATCH ROUTE UNIT
      ================================================= */

      const unitMenu =
        findMenuByRoute(
          menus,
          unitRoute,
        );

      if (unitMenu) {
        return unitMenu;
      }

      /* =================================================
         4. MATCH NORMALIZED DASHBOARD ROUTE
      ================================================= */

      const normalizedRoute =
        `/${segments
          .slice(2)
          .join("/")}`;

      const normalizedMenu =
        menus.find(
          (menu) => {

            if (
              !menu?.route
            ) {
              return false;
            }

            const menuRoute =
              menu.route
                .replace(
                  /^\/+/,
                  "/",
                )
                .replace(
                  /\/+$/,
                  "",
                );

            const targetRoute =
              normalizedRoute
                .replace(
                  /^\/+/,
                  "/",
                )
                .replace(
                  /\/+$/,
                  "",
                );

            return (
              menuRoute ===
              targetRoute
            );
          },
        );

      if (normalizedMenu) {
        return normalizedMenu;
      }

      return undefined;

    }, [
      pathname,
      isAdminRoute,
      systemMenus,
      sidebarMenus,
      activeMenus,
    ]);

  return currentMenu;
}

