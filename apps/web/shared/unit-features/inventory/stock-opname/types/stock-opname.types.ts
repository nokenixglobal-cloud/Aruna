//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/types/stock-opname.types.ts
//=================================================================================

export type StockOpnameMode = "TENANT" | "UNIT";

export type StockOpnameScope = {
  mode: StockOpnameMode;
  tenantId?: string;
  unitUuid?: string;
};

export type StockOpnameStatus =
  | "draft"
  | "finalized";

export type StockOpnameWarehouse = {
  id: string;
  name: string;
};

export type StockOpnameMovementDifference =
  | "surplus"
  | "shortage"
  | "match";

export type StockOpnameItem = {
  id: string;
  opname_id: string;
  product_id: string;
  variant_id?: string | null;

  system_qty: number;
  counted_qty: number;
  difference_qty: number;

  notes?: string | null;
  created_at: string;
};

export type StockOpname = {
  id: string;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  warehouse_id: string;
  opname_date: string;

  status: StockOpnameStatus;

  notes?: string | null;
  created_by?: string | null;

  created_at: string;

  items?: StockOpnameItem[];
};

export type StockOpnamePagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type StockOpnameListResponse = {
  success: boolean;
  data: StockOpname[];
  meta: StockOpnamePagination;
};

export type CreateStockOpnameItemPayload = {
  product_id: string;
  variant_id?: string | null;

  system_qty: number;
  counted_qty: number;

  notes?: string;
};

export type CreateStockOpnamePayload = {
  tenant_id?: string | null;
  unit_uuid?: string | null;

  warehouse_id: string;
  opname_date: string;

  status?: StockOpnameStatus;
  notes?: string;

  items: CreateStockOpnameItemPayload[];
};

export type UpdateStockOpnamePayload = {
  warehouse_id?: string;
  opname_date?: string;
  status?: StockOpnameStatus;
  notes?: string;

  items?: CreateStockOpnameItemPayload[];
};

export type StockOpnameRange =
  | "7d"
  | "30d"
  | "90d";

export type StockOpnameFilters = {
  page: number;
  limit: number;

  range: StockOpnameRange;

  warehouseId: string;
  status: string;
  search: string;

  dateFrom?: string;
  dateTo?: string;
};

export type StockOpnameProductOption = {
  id: string;
  name: string;

  product_id?: string;
  barcode?: string | null;
  product_barcode?: string | null;

  variant_id?: string | null;
  variant_name?: string | null;
  variant_barcode?: string | null;

  base_unit_id?: string | null;
  unit_id?: string | null;
  unit_name?: string | null;
  unit_symbol?: string | null;
  unit_barcode?: string | null;

  stock_quantity?: number | null;
  cost_price?: number | null;
  cost_per_unit?: number | null;
};

export type StockOpnameFormItem = {
  id: string;

  product_id: string;
  variant_id?: string | null;

  product_name: string;
  product_barcode?: string | null;

  variant_name?: string | null;
  variant_barcode?: string | null;

  unit_id?: string | null;
  unit_name?: string | null;
  unit_symbol?: string | null;
  unit_barcode?: string | null;

  warehouse_id: string;

  system_qty: number;
  counted_qty: number;
  difference_qty: number;

  notes?: string;
};

export type StockOpnameSummary = {
  totalOpname: number;
  draftOpname: number;
  finalizedOpname: number;
  totalDifference: number;
};

export type StockOpnameProps = StockOpnameScope & {
  apiEndpoint?: string;
  onSuccess?: () => void;
  create?: boolean;
};

export type StockOpnameCreateProps =
  StockOpnameScope & {
    backUrl?: string;
    apiEndpoint?: string;
    onSuccess?: () => void;
  };