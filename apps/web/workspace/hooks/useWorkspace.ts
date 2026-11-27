//=========================================
// apps\web\workspace\hooks\useWorkspace.ts
//=========================================

"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";

import { useDashboard } from "@/app/dashboard/_core";

import { useModuleMenu } from "./useModuleMenu";

import { buildWorkspace } from "../services/workspace.service";

/* =====================================================
   WORKSPACE
===================================================== */

export function useWorkspace() {
  const {
    company,
    activeUnit,
    tenant,
    isAdminMode,
  } = useDashboard();
  const pathname = usePathname();

  const {
    rootMenu,
    menus,
  } = useModuleMenu();

  const result = useMemo(() => {
    const workspace = buildWorkspace(
      company,
      activeUnit,
      menus,
      rootMenu,
      !!isAdminMode,
    );
    const routeContextId = pathname.match(/^\/dashboard\/([^/]+)/)?.[1] ?? "";
    const isTenantWorkspace = Boolean(
      !isAdminMode && tenant?.id && routeContextId === tenant.id,
    );

    return {
      ...workspace,
      isTenantWorkspace,
      hero: isTenantWorkspace
        ? {
            title: tenant?.name || "Dashboard Toko",
            subtitle: "Dashboard Tenant",
            logo: tenant?.logo ?? null,
          }
        : workspace.hero,
    };
  },
    [
      company,
      activeUnit,
      menus,
      rootMenu,
      isAdminMode,
      pathname,
      tenant,
    ],
  );

  return {
    ...result,
    company,
    activeUnit,
    isAdminMode: !!isAdminMode,
    rootMenu,
    menus,
  };
}
