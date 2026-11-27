//===================================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\variants\create\page.tsx
//===================================================================================

"use client";

import React from "react";

import ProductVariants from "@/shared/unit-features/products/product-variants/ProductVariants";
import { useDashboard } from "@/app/dashboard/_core";

interface CreateProductVariantPageRouteProps {
  params: Promise<{
    contextUuid: string;
    productId: string;
  }>;
}

export default function CreateProductVariantPageRoute({
  params,
}: CreateProductVariantPageRouteProps) {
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
        isCreate={true}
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
        isCreate={true}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  return null;
}