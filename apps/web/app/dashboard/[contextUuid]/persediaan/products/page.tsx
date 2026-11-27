//====================================================
// apps\web\app\dashboard\[contextUuid]\products\page.tsx
//====================================================

"use client";

import React from "react";

import ProductsMaster from "@/shared/unit-features/products/products-master/ProductsMaster";
import { useDashboard } from "@/app/dashboard/_core";

interface ProductsPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function ProductsPageRoute({
  params,
}: ProductsPageRouteProps) {
  const { contextUuid } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <ProductsMaster
        mode="TENANT"
        tenantId={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint="/api/products"
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <ProductsMaster
        mode="UNIT"
        unitUuid={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint="/api/products"
      />
    );
  }

  return null;
}