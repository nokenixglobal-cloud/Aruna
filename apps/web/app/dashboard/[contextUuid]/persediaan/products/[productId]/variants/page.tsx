//=========================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\variants\page.tsx
//=========================================================================

"use client";

import React from "react";

import ProductVariants from "@/shared/unit-features/products/product-variants/ProductVariants";
import { useDashboard } from "@/app/dashboard/_core";

interface ProductVariantsPageRouteProps {
  params: Promise<{
    contextUuid: string;
    productId: string;
  }>;
}

export default function ProductVariantsPageRoute({
  params,
}: ProductVariantsPageRouteProps) {
  const { contextUuid, productId } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (tenant?.id === contextUuid) {
    return (
      <ProductVariants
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
      <ProductVariants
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