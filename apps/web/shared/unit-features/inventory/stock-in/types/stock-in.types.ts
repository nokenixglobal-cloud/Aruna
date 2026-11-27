//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\types\stock-in.types.ts
//===================================================================

export type StockInMode = "TENANT" | "UNIT";

export type StockInScope = {
  mode: StockInMode;
  tenantId?: string;
  unitUuid?: string;
};

export type StockInRange =
  | "7d"
  | "30d"
  | "90d";

export type StockInWarehouse = {
  id: string;
  name: string;
};

export type StockInReason =
  | "PURCHASE"
  | "RETURN"
  | "ADJUSTMENT"
  | string;

//===================================================================
// STOCK IN MOVEMENT
//===================================================================

export type StockInMovement = {
  id: string;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  product_id: string;
  variant_id?: string | null;
  warehouse_id: string;

  movement_type: string;
  quantity: number;
  movement_direction: string;
  movement_reason: StockInReason;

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

export type StockInPagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type StockInListResponse = {
  success: boolean;
  data: StockInMovement[];
  meta: StockInPagination;
};

//===================================================================
// CREATE PAYLOAD
//===================================================================

export type StockInItemPayload = {
  product_id: string;
  variant_id?: string | null;

  warehouse_id: string;

  quantity: number;

  unit_id?: string | null;

  /**
   * Harga modal aktual pada saat Stock In.
   * Nilai ini menggunakan harga SATUAN DASAR.
   */
  cost_per_unit?: number | null;

  note?: string;
};

export type CreateStockInPayload = {
  tenant_id?: string | null;
  unit_uuid?: string | null;
  warehouse_id?: string | null;

  reason?: string;
  movement_date?: string;
  reference_number?: string;
  note?: string;

  items: StockInItemPayload[];
};

//===================================================================
// FILTERS
//===================================================================

export type StockInFilters = {
  page: number;
  limit: number;
  range: StockInRange;

  warehouseId: string;

  /**
   * Pencarian Stock In:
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

/**
 * Product yang dipilih pada Stock In.
 *
 * Data harga dan barcode yang digunakan
 * pada Stock In mengacu ke SATUAN DASAR.
 *
 * Barcode satuan konversi tidak digunakan
 * sebagai barcode utama Stock In.
 */
export type StockInProductOption = {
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
   * Harga modal terakhir/default
   * untuk SATUAN DASAR.
   */
  cost_price?: number | null;
  cost_per_unit?: number | null;
};

//===================================================================
// STOCK IN FORM ITEM
//===================================================================

export type StockInFormItem = {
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
   * Quantity Stock In.
   */
  quantity: number;

  /**
   * Harga modal SATUAN DASAR.
   * Default berasal dari harga modal terakhir,
   * tetapi dapat diedit saat Stock In.
   */
  cost_per_unit?: number | null;

  /**
   * Total harga otomatis:
   *
   * cost_per_unit × quantity
   */
  total_cost?: number | null;

  note?: string;
};

//===================================================================
// SUMMARY
//===================================================================

export type StockInSummary = {
  totalTransaction: number;
  totalQuantity: number;
  todayTransaction: number;
  activeWarehouse: number;
};

//===================================================================
// PROPS
//===================================================================

export type StockInProps =
  StockInScope & {
    apiEndpoint?: string;
    onSuccess?: () => void;
  };

export type StockInCreateProps =
  StockInScope & {
    backUrl?: string;
    apiEndpoint?: string;
    onSuccess?: () => void;
  };