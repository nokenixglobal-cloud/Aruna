//======================================================
// apps/web/hooks/useTenantFeature.ts
//======================================================

"use client";

import { useDashboard } from "@/app/dashboard/_core";

/* =====================================================
   TENANT FEATURE
===================================================== */

export default function useTenantFeature() {

  const {
    isAdminMode,
  } = useDashboard();

  return {

    /* Preview Mode (System Admin) */
    isPreview:
      isAdminMode,

    /* Boleh memanggil API tenant */
    canLoadData:
      !isAdminMode,

    /* Boleh Create / Edit / Delete */
    canEdit:
      !isAdminMode,

  };

}