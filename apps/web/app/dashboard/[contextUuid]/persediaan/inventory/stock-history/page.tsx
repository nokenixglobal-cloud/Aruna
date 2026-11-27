//=========================================================
// apps/web/app/dashboard/[contextUuid]/inventory/stock-history/page.tsx
//=========================================================

"use client";

import React from "react";

import { useDashboard } from "@/app/dashboard/_core";
import StockHistoryPage from "@/shared/unit-features/inventory/stock-history/components/StockHistoryPage";

interface StockHistoryPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function StockHistoryPageRoute({
  params,
}: StockHistoryPageRouteProps) {
  const { contextUuid } = React.use(params);

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <StockHistoryPage
        mode="TENANT"
        tenantId={contextUuid}
        apiEndpoint="/api/inventory/stock-history"
      />
    );
  }

  if (activeUnit?.id === contextUuid) {
    return (
      <StockHistoryPage
        mode="UNIT"
        unitUuid={contextUuid}
        apiEndpoint="/api/inventory/stock-history"
      />
    );
  }

  return null;
}
