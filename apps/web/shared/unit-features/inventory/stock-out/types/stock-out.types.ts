//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\types\stock-out.types.ts
//===================================================================

export type StockOutMode = "TENANT" | "UNIT";

export type StockOutScope = {
  mode: StockOutMode;
  tenantId?: string;
  unitUuid?: string;
};

export type StockOutRange =
  | "7d"
  | "30d"
  | "90d";

export type StockOutWarehouse = {
  id: string;
  name: string;
};

export type StockOutReason =
  | "sale"
  | "transfer"
  | "return"
  | "adjustment"
  | "damage"
  | string;

//===================================================================
// STOCK OUT MOVEMENT
//===================================================================

export type StockOutMovement = {
  id: string;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  product_id: string;
  variant_id?: string | null;
  warehouse_id: string;

  movement_type: string;
  quantity: number;
  movement_direction: string;
  movement_reason: StockOutReason;

  qty_before: number;
  qty_after: number;

  cost_price?: number | null;
  cost_per_unit?: number | null;
  total_cost?: number | null;

  source: string;
  reference_id?: string | null;
  reference_type?: string | null;

  notes?: string | null;

  created_by?: string | null;

  movement_date: string;
  created_at: string;
};

//===================================================================
// PAGINATION
//===================================================================

export type StockOutPagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type StockOutListResponse = {
  success: boolean;
  data: StockOutMovement[];
  meta: StockOutPagination;
};

//===================================================================
// CREATE PAYLOAD
//===================================================================

export type StockOutItemPayload = {
  product_id: string;
  variant_id?: string | null;
  warehouse_id: string;
  quantity: number;
  unit_id?: string | null;
  cost_per_unit?: number | null;
  note?: string;
};

export type CreateStockOutPayload = {
  tenant_id?: string | null;
  unit_uuid?: string | null;
  warehouse_id?: string | null;
  reason?: string;
  movement_date?: string;
  reference_number?: string;
  note?: string;

  items: StockOutItemPayload[];
};

//===================================================================
// FILTERS
//===================================================================

export type StockOutFilters = {
  page: number;
  limit: number;
  range: StockOutRange;
  warehouseId: string;

  /**
   * Pencarian Stock Out:
   * - reference number
   * - reason
   * - product name
   * - barcode
   */
  search: string;
  reason: string;
  dateFrom?: string;
  dateTo?: string;
};

//===================================================================
// PRODUCT OPTION
//===================================================================

export type StockOutProductOption = {
  id: string;
  name: string;
  product_id?: string;

  /**
   * Barcode SATUAN DASAR.
   */
  barcode?: string | null;

  product_barcode?: string | null;

  variant_id?: string | null;
  variant_name?: string | null;
  variant_barcode?: string | null;

  /**
   * SATUAN DASAR.
   */
  base_unit_id?: string | null;

  unit_id?: string | null;
  unit_name?: string | null;
  unit_symbol?: string | null;

  /**
   * Barcode SATUAN DASAR.
   */
  unit_barcode?: string | null;

  /**
   * Harga modal SATUAN DASAR.
   */
  cost_price?: number | null;
  cost_per_unit?: number | null;

  /**
   * Stock tersedia pada gudang yang dipilih.
   */
  stock_quantity?: number | null;
};

//===================================================================
// STOCK OUT FORM ITEM
//===================================================================

export type StockOutFormItem = {
  id: string;

  product_id: string;
  variant_id?: string | null;
  unit_id?: string | null;
  product_name: string;

  /**
   * Barcode SATUAN DASAR.
   */
  product_barcode?: string | null;

  variant_name?: string | null;
  variant_barcode?: string | null;

  /**
   * SATUAN DASAR.
   */
  unit_name?: string | null;
  unit_symbol?: string | null;
  unit_barcode?: string | null;

  warehouse_id: string;

  /**
   * Stock tersedia sebelum Stock Out.
   */
  available_quantity?: number | null;

  /**
   * Quantity Stock Out.
   */
  quantity: number;

  /**
   * Harga modal SATUAN DASAR.
   */
  cost_per_unit?: number | null;

  /**
   * Total harga modal:
   *
   * cost_per_unit × quantity
   */
  total_cost?: number | null;

  note?: string;
};

//===================================================================
// SUMMARY
//===================================================================

export type StockOutSummary = {
  totalTransaction: number;
  totalQuantity: number;
  todayTransaction: number;
  activeWarehouse: number;
};

//===================================================================
// PROPS
//===================================================================

export type StockOutProps =
  StockOutScope & {
    apiEndpoint?: string;
    onSuccess?: () => void;
  };

export type StockOutCreateProps =
  StockOutScope & {
    backUrl?: string;
    apiEndpoint?: string;
    onSuccess?: () => void;
  };

