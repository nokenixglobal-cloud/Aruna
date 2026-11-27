export type StockInMode = 'TENANT' | 'UNIT';
export type StockInRange = '7d' | '30d' | '90d';
export type StockInReason = 'PURCHASE' | 'RETURN' | 'ADJUSTMENT';

export type StockInWarehouse = { id: string; name: string };

export type StockInProduct = {
  id: string;
  productId: string;
  variantId?: string | null;
  name: string;
  variantName?: string | null;
  sku?: string | null;
  barcode?: string | null;
  unitId?: string | null;
  unitName: string;
  unitSymbol?: string | null;
  costPerUnit: number;
};

export type StockInLine = {
  id: string;
  product: StockInProduct;
  quantity: string;
  costPerUnit: string;
};

export type StockInRecord = {
  id: string;
  productId: string;
  productName: string;
  variantName?: string | null;
  warehouseId?: string | null;
  warehouseName?: string | null;
  quantity: number;
  reason: string;
  movementDate: string;
  reference?: string | null;
  note?: string | null;
  costPerUnit?: number | null;
  totalCost?: number | null;
};

export type StockInListMeta = { page: number; limit: number; total: number; totalPages: number };

export type StockInListParams = {
  mode: StockInMode;
  contextUuid: string;
  page: number;
  limit: number;
  range: StockInRange;
  warehouseId: string;
  reason: string;
  search: string;
};

export type CreateStockInPayload = {
  reason: StockInReason;
  movement_date?: string;
  reference_number?: string;
  note?: string;
  warehouse_id: string;
  items: Array<{
    product_id: string;
    variant_id?: string | null;
    warehouse_id: string;
    quantity: number;
    unit_id?: string | null;
    cost_per_unit: number;
    note?: string;
  }>;
};
