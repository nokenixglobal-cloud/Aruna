//===============================================================================
// apps\web\app\dashboard\[contextUuid]\assembled-products\[Id]\edit\page.tsx
//===============================================================================

"use client";

import { useParams } from "next/navigation";

import AssembledProductsEdit from "@/shared/unit-features/assembled-products/assembled-products-edit/AssembledProductsEdit";
import { useDashboard } from "@/app/dashboard/_core";

export default function Page() {
  const params = useParams<{
    contextUuid: string;
    Id: string;
  }>();

  const { tenant, activeUnit } = useDashboard();

  const contextUuid = String(
    params?.contextUuid ?? "",
  ).trim();

  const productId = String(
    params?.Id ?? "",
  ).trim();

  console.log("[ASSEMBLED EDIT PAGE]", {
    contextUuid,
    productId,
    tenantId: tenant?.id,
    activeUnitId: activeUnit?.id,
  });

  if (!contextUuid || !productId) {
    return null;
  }

  const API =
    process.env.NEXT_PUBLIC_API_URL!;

  if (tenant?.id === contextUuid) {
    return (
      <AssembledProductsEdit
        mode="TENANT"
        entityId={contextUuid}
        productId={productId}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <AssembledProductsEdit
        mode="UNIT"
        entityId={contextUuid}
        productId={productId}
      />
    );
  }

  return null;
}