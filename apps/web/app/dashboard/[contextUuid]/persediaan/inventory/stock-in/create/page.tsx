//====================================================
// apps\web\app\dashboard\[contextUuid]\inventory\stock-in\create\page.tsx
//====================================================

"use client";

import React from "react";

import StockInPage from "@/shared/unit-features/inventory/stock-in/components/StockInPage";
import { useDashboard } from "@/app/dashboard/_core";

interface StockInCreatePageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockInCreatePageRoute({
  params,
}: StockInCreatePageRouteProps) {
  const { contextUuid } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <StockInPage
        mode="TENANT"
        tenantId={contextUuid}
        apiEndpoint="/api/inventory/stock-in"
        create
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <StockInPage
        mode="UNIT"
        unitUuid={contextUuid}
        apiEndpoint="/api/inventory/stock-in"
        create
      />
    );
  }

  return null;
}