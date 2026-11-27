//=======================================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\product-units\page.tsx
//=======================================================================

"use client";

import React from "react";

import { useRouter } from "next/navigation";
import { ProductUnits } from "@/shared/unit-features/product-units";
import { useDashboard } from "@/app/dashboard/_core";

export default function UnitProductUnits() {
  const router = useRouter();
  const {tenant, activeUnit} = useDashboard();
  const contextUuid =
    typeof window !== "undefined"
      ? window.location.pathname
          .split("/")
          .filter(Boolean)[1] ?? ""
      : "";

  // =====================================================
  // TENANT
  // =====================================================

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <ProductUnits
        mode="TENANT"
        tenantId={contextUuid}
        showBackButton
        onBack={() =>
          router.back()
        }
      />
    );
  }

  // =====================================================
  // UNIT
  // =====================================================

  if (
    activeUnit?.id === contextUuid
  ) {
    return (
      <ProductUnits
        mode="UNIT"
        unitUuid={contextUuid}
        showBackButton
        onBack={() =>
          router.back()
        }
      />
    );
  }

  return null;
}