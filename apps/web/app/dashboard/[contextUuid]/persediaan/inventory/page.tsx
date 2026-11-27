//====================================================
// apps\web\app\dashboard\[contextUuid]\inventory\page.tsx
//====================================================

"use client";

import React from "react";

import InventoryDashboard from "@/shared/unit-features/inventory/inventory-balances/InventoryBalances";
import { useDashboard } from "@/app/dashboard/_core";

interface InventoryPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function InventoryPageRoute({
  params,
}: InventoryPageRouteProps) {
  const { contextUuid } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <InventoryDashboard
        mode="TENANT"
        tenantId={contextUuid}
        apiEndpoint="/api/stock-balances"
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <InventoryDashboard
        mode="UNIT"
        unitUuid={contextUuid}
        apiEndpoint="/api/stock-balances"
      />
    );
  }

  return null;
}

