//====================================================
// apps\web\app\dashboard\[contextUuid]\inventory\stock-out\create\page.tsx
//====================================================

"use client";

import React from "react";

import StockOutPage from "@/shared/unit-features/inventory/stock-out/components/StockOutPage";
import { useDashboard } from "@/app/dashboard/_core";

interface StockOutCreatePageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockOutCreatePageRoute({
  params,
}: StockOutCreatePageRouteProps) {
  const { contextUuid } =
    React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <StockOutPage
        mode="TENANT"
        tenantId={contextUuid}
        apiEndpoint="/api/inventory/stock-out"
        create
      />
    );
  }

  if (
    activeUnit?.id === contextUuid
  ) {
    return (
      <StockOutPage
        mode="UNIT"
        unitUuid={contextUuid}
        apiEndpoint="/api/inventory/stock-out"
        create
      />
    );
  }

  return null;
}