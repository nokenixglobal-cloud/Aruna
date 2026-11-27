//=======================================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\variants\auto-generate\page.tsx
//=======================================================================================

"use client";

import React from "react";

import AutoGenerateVariants from "@/shared/unit-features/products/AutoGenerateVariants";
import { useDashboard } from "@/app/dashboard/_core";

export default function AutoGenerateVariantsPage() {
  const params = React.useParams<{
    contextUuid: string;
    productId: string;
  }>();

  const contextUuid = params?.contextUuid;
  const productId = params?.productId;

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (!contextUuid || !productId) {
    return null;
  }

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (tenant?.id === contextUuid) {
    return (
      <AutoGenerateVariants
        mode="TENANT"
        tenantId={contextUuid}
        productId={productId}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <AutoGenerateVariants
        mode="UNIT"
        unitUuid={contextUuid}
        productId={productId}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  return null;
}