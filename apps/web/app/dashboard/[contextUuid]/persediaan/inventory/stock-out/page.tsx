//====================================================
// apps\web\app\dashboard\[contextUuid]\inventory\stock-out\page.tsx
//====================================================

"use client";

import React from "react";

import StockOutPage from "@/shared/unit-features/inventory/stock-out/components/StockOutPage";
import { useDashboard } from "@/app/dashboard/_core";

interface StockOutPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockOutPageRoute({
  params,
}: StockOutPageRouteProps) {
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
      />
    );
  }

  return null;
}