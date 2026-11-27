//===========================================================
// apps\web\app\dashboard\[contextUuid]\products\create\page.tsx
//===========================================================
"use client";

import React from "react";

import ProductsCreate from "@/shared/unit-features/products/products-create/ProductsCreate";
import { useDashboard } from "@/app/dashboard/_core";

interface ProductsCreatePageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function ProductsCreatePageRoute({
  params,
}: ProductsCreatePageRouteProps) {
  const { contextUuid } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  const API = process.env.NEXT_PUBLIC_API_URL!;

  if (tenant?.id === contextUuid) {
    return (
      <ProductsCreate
        mode="TENANT"
        tenantId={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <ProductsCreate
        mode="UNIT"
        unitUuid={contextUuid}
        basePath={`/dashboard/${contextUuid}/persediaan`}
        apiEndpoint={`${API}/products`}
      />
    );
  }

  return null;
}