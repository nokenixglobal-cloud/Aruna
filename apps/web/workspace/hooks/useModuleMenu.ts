//==========================================
// apps\web\workspace\hooks\useModuleMenu.ts
//==========================================

"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";

import { buildModuleMenu } from "../services/workspace.service";

/* =====================================================
   MODULE MENU
===================================================== */

export function useModuleMenu() {
  const pathname = usePathname();

  const {
    company,
    activeUnit,
    activeMenus,
    isAdminMode,
  } = useDashboard();

  return useMemo(
    () =>
      buildModuleMenu({
        pathname,
        company,
        activeUnit,
        activeMenus,
        isAdminMode: !!isAdminMode,
      }),
    [
      pathname,
      company,
      activeUnit,
      activeMenus,
      isAdminMode,
    ],
  );
}

