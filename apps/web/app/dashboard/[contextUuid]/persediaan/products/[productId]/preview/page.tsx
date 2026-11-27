//===========================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\preview\page.tsx
//===========================================================================

"use client";

import React from "react";

import ProductsPreview from "@/shared/unit-features/products/product-preview/ProductsPreview";
import { useDashboard } from "@/app/dashboard/_core";

interface ProductPreviewPageRouteProps {
  params: Promise<{
    contextUuid: string;
    productId: string;
  }>;
}

export default function ProductPreviewPage({
  params,
}: ProductPreviewPageRouteProps) {
  const { contextUuid, productId } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const API =
    process.env.NEXT_PUBLIC_API_URL!;

  if (tenant?.id === contextUuid) {
    return (
      <ProductsPreview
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
      <ProductsPreview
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

