//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnamePage.tsx
//=================================================================================

"use client";

import React from "react";

import StockOpnameList from "./StockOpnameList";
import StockOpnameCreate from "./StockOpnameCreate";

import type {
  StockOpnameProps,
} from "../types/stock-opname.types";

type StockOpnamePageProps =
  StockOpnameProps & {
    create?: boolean;
  };

export default function StockOpnamePage({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
  create = false,
}: StockOpnamePageProps) {
  if (create) {
    return (
      <StockOpnameCreate
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        apiEndpoint={apiEndpoint}
        onSuccess={onSuccess}
      />
    );
  }

  return (
    <StockOpnameList
      mode={mode}
      tenantId={tenantId}
      unitUuid={unitUuid}
      apiEndpoint={apiEndpoint}
      onSuccess={onSuccess}
    />
  );
}