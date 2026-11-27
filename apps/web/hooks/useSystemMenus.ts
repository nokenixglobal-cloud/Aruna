//======================================================
// apps\web\hooks\useSystemMenus.ts
//======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import axios from "@/lib/axios";

import type {
  DashboardMenu,
} from "@/app/dashboard/_core/types";

/* =====================================================
   HOOK
===================================================== */

export function useSystemMenus(
  enabled = true,
) {

  const [
    menus,
    setMenus,
  ] = useState<DashboardMenu[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /* ===================================================
     LOAD SYSTEM MENUS
  =================================================== */

  const loadMenus =
    useCallback(async () => {

      /*
       * Jangan request jika bukan
       * halaman System / Admin.
       */
      if (!enabled) {

        setMenus([]);
        setLoading(false);
        setError(null);

        return;

      }

      try {

        setLoading(true);
        setError(null);

        const res =
          await axios.get(
            "/menu-system",
          );

        const data =
          Array.isArray(res.data)
            ? res.data
            : [];

        /*
         * /menu-system mengembalikan:
         *
         * {
         *   id,
         *   menu_id,
         *   created_at,
         *   menu: {...}
         * }
         *
         * PageHeader membutuhkan
         * object menu.
         */

        const systemMenus =
          data
            .map(
              (item: any) =>
                item?.menu,
            )
            .filter(
              Boolean,
            ) as DashboardMenu[];

        setMenus(
          systemMenus,
        );

      } catch (err) {

        console.error(
          "LOAD SYSTEM MENUS ERROR:",
          err,
        );

        setMenus([]);

        setError(
          "Gagal memuat menu system.",
        );

      } finally {

        setLoading(false);

      }

    }, [
      enabled,
    ]);

  /* ===================================================
     LOAD / CLEAR BERDASARKAN ENABLED
  =================================================== */

  useEffect(() => {

    if (!enabled) {

      setMenus([]);
      setLoading(false);
      setError(null);

      return;

    }

    void loadMenus();

  }, [
    enabled,
    loadMenus,
  ]);

  return {

    menus,

    loading,

    error,

    reload:
      loadMenus,

  };

}

export default useSystemMenus;

