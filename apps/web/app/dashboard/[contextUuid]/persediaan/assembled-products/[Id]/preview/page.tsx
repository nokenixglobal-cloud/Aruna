//===============================================================================
// apps\web\app\dashboard\[contextUuid]\assembled-products\[Id]\preview\page.tsx
//===============================================================================

"use client";

import { useParams } from "next/navigation";

import AssembledProductDetail from "@/shared/unit-features/assembled-products/assembled-products-detail/AssembledProductDetail";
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

  console.log("[ASSEMBLED DETAIL PAGE]", {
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
      <AssembledProductDetail
        mode="TENANT"
        entityId={contextUuid}
        productId={productId}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/assembled-products`}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <AssembledProductDetail
        mode="UNIT"
        entityId={contextUuid}
        productId={productId}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/assembled-products`}
      />
    );
  }

  return null;
}