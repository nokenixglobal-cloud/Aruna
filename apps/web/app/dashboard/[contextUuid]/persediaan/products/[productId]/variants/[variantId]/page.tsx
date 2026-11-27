//=======================================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\variants\[variantId]\page.tsx
//=======================================================================================

"use client";

import React from "react";

import ProductVariants from "@/shared/unit-features/products/product-variants/ProductVariants";
import { useDashboard } from "@/app/dashboard/_core";

interface ProductVariantDetailPageRouteProps {
  params: Promise<{
    contextUuid: string;
    productId: string;
    variantId: string;
  }>;
}

export default function ProductVariantDetailPageRoute({
  params,
}: ProductVariantDetailPageRouteProps) {
  const {
    contextUuid,
    productId,
    variantId,
  } = React.use(params);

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
        variantId={variantId}
        isPreview={true}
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
        variantId={variantId}
        isPreview={true}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  return null;
}