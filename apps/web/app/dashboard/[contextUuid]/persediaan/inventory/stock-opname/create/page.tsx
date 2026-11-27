//====================================================
// apps\web\app\dashboard\[contextUuid]\inventory\stock-opname\create\page.tsx
//====================================================

"use client";

import React from "react";

import StockOpnamePage from "@/shared/unit-features/inventory/stock-opname/components/StockOpnamePage";
import { useDashboard } from "@/app/dashboard/_core";

interface StockOpnameCreatePageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockOpnameCreatePageRoute({
  params,
}: StockOpnameCreatePageRouteProps) {
  const { contextUuid } =
    React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <StockOpnamePage
        mode="TENANT"
        tenantId={contextUuid}
        apiEndpoint="/api/inventory/stock-opname"
        create
      />
    );
  }

  if (
    activeUnit?.id === contextUuid
  ) {
    return (
      <StockOpnamePage
        mode="UNIT"
        unitUuid={contextUuid}
        apiEndpoint="/api/inventory/stock-opname"
        create
      />
    );
  }

  return null;
}