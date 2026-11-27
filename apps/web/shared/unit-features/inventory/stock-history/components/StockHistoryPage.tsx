//================================================================================
// apps/web/shared/unit-features/inventory/stock-history/components/StockHistoryPage.tsx
//================================================================================

"use client";

import StockHistory from "./StockHistory";

import type {
  StockHistoryProps,
} from "../types/stock-history.types";

export default function StockHistoryPage(
  props: StockHistoryProps,
) {
  return <StockHistory {...props} />;
}
