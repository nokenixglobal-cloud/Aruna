//=======================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\brands-product\page.tsx
//=======================================================

"use client";

import React from "react";
import { Brands } from "@/shared/unit-features/brands";
import { useDashboard } from "@/app/dashboard/_core";

interface BrandsPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function BrandsPageRoute({
  params,
}: BrandsPageRouteProps) {
  const { contextUuid } = React.use(params);
  const {tenant, activeUnit} = useDashboard();

  /*
   * =====================================================
   * TENANT
   *
   * /dashboard/{tenantUuid}/pengaturan/brands-product
   *
   * Tenant dapat:
   * - menggunakan Master Brand
   * - menambahkan custom brand
   * - mengelola konfigurasi brand tenant
   * =====================================================
   */

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <Brands
        mode="TENANT"
        tenantId={contextUuid}
        showBackButton
        onBack={() =>
          window.history.back()
        }
      />
    );
  }

  /*
   * =====================================================
   * UNIT
   *
   * /dashboard/{unitUuid}/pengaturan/brands-product
   *
   * Unit dapat:
   * - menggunakan Master Brand
   * - menambahkan custom brand
   * - mengelola konfigurasi brand unit
   * =====================================================
   */

  if (
    activeUnit?.id === contextUuid
  ) {
    return (
      <Brands
        mode="UNIT"
        unitUuid={contextUuid}
        showBackButton
        onBack={() =>
          window.history.back()
        }
      />
    );
  }

  /*
   * =====================================================
   * CONTEXT BELUM TERSEDIA / TIDAK VALID
   * =====================================================
   */

  return null;
}
