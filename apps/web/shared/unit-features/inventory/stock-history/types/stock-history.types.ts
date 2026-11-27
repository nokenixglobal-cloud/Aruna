//================================================================================
// apps/web/shared/unit-features/inventory/stock-history/types/stock-history.types.ts
//================================================================================

export type StockHistoryMode =
  | "TENANT"
  | "UNIT";

export type StockHistorySource =
  | ""
  | "STOCK_IN"
  | "STOCK_OUT"
  | "STOCK_OPNAME";

export type StockHistoryRange =
  | "7d"
  | "30d"
  | "90d";

export type StockMovementDirection =
  | "IN"
  | "OUT";

export type StockHistoryItem = {
  id: string;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  product_id: string;
  product_name?: string | null;

  variant_id?: string | null;
  variant_name?: string | null;

  warehouse_id?: string | null;
  warehouse_name?: string | null;

  movement_type: string;
  movement_direction: StockMovementDirection;
  movement_reason: string;

  quantity: number;
  qty_before: number;
  qty_after: number;

  source?: string | null;
  reference_id?: string | null;
  reference_type?: string | null;
  notes?: string | null;

  created_by?: string | null;
  movement_date: string;
  created_at: string;
};

export type StockHistorySummary = {
  total_movements: number;
  stock_in_qty: number;
  stock_out_qty: number;
  stock_opname_qty: number;
};

export type StockHistoryPagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type StockHistoryListResponse = {
  success: boolean;
  data: StockHistoryItem[];
  summary: StockHistorySummary;
  meta: StockHistoryPagination;
};

export type StockHistoryWarehouse = {
  id: string;
  name: string;
};

export type StockHistoryProps = {
  mode: StockHistoryMode;
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint?: string;
};
