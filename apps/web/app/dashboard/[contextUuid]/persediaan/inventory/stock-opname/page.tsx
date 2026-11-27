//==================================================================
// apps\web\app\dashboard\[unitUuid]\inventory\stock-opname\page.tsx
//==================================================================

"use client";

import React from "react";

import StockOpnamePage from "@/shared/unit-features/inventory/stock-opname/components/StockOpnamePage";
import { useDashboard } from "@/app/dashboard/_core";

interface StockOpnamePageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockOpnamePageRoute({
  params,
}: StockOpnamePageRouteProps) {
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
      />
    );
  }

  return null;
}