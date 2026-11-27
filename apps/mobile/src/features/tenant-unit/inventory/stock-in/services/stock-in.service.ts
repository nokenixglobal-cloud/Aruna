import { apiRequest } from '@/lib/api';
import type { CreateStockInPayload, StockInListMeta, StockInListParams, StockInMode, StockInProduct, StockInRecord, StockInWarehouse } from '../types/stock-in.types';
import { getStockInDateRange } from '../utils/stock-in.utils';

const rowsOf = (value: any): any[] => {
  for (let depth = 0; depth < 6 && value != null; depth += 1) {
    if (Array.isArray(value)) return value;
    value = value.data ?? value.items ?? value.rows ?? value.movements ?? value.products ?? value.results;
  }
  return [];
};

const scopeQuery = (mode: StockInMode, contextUuid: string) => new URLSearchParams({
  [mode === 'TENANT' ? 'tenant_id' : 'unit_uuid']: contextUuid,
});

function baseUnitOf(units: any[], baseUnitId?: string | null) {
  return units.find((unit) => unit?.is_base === true)
    ?? units.find((unit) => String(unit?.unit_id ?? unit?.id ?? '') === String(baseUnitId ?? ''))
    ?? units.find((unit) => Number(unit?.conversion) === 1)
    ?? null;
}

function hasWarehouseStock(stocks: any[], warehouseId: string) {
  if (stocks.length === 0) return true;
  return stocks.some((stock) => String(stock?.warehouse_id ?? stock?.warehouse?.id ?? '') === warehouseId);
}

function toProduct(product: any, variant: any | null): StockInProduct | null {
  const productId = String(product?.id ?? product?.product_id ?? '');
  const variantId = variant?.id ? String(variant.id) : null;
  if (!productId) return null;

  const productBaseUnit = product?.base_unit ?? product?.unit ?? null;
  const productBaseUnitId = product?.base_unit_id ?? productBaseUnit?.unit_id ?? productBaseUnit?.id ?? null;
  const variantUnits = Array.isArray(variant?.units) ? variant.units : [];
  const productUnits = Array.isArray(product?.units) ? product.units : [];
  const unit = variant ? baseUnitOf(variantUnits, productBaseUnitId) ?? baseUnitOf(productUnits, productBaseUnitId) ?? productBaseUnit : baseUnitOf(productUnits, productBaseUnitId) ?? productBaseUnit;
  if (!unit) return null;

  const unitId = unit?.unit_id ?? unit?.id ?? productBaseUnitId;
  const unitName = String(unit?.unit_name ?? unit?.name ?? product?.unit_name ?? product?.unit?.name ?? 'Pcs');
  const unitSymbol = unit?.unit_symbol ?? unit?.symbol ?? product?.unit_symbol ?? product?.unit?.symbol ?? null;
  const cost = Number(unit?.cost_price ?? unit?.cost ?? variant?.cost_price ?? product?.cost_price ?? 0);

  return {
    id: variantId ? `${productId}:${variantId}` : productId,
    productId,
    variantId,
    name: String(product?.name ?? product?.product_name ?? 'Produk'),
    variantName: variant?.name ?? variant?.variant_name ?? null,
    sku: variant?.sku ?? product?.sku ?? null,
    barcode: unit?.barcode ?? unit?.unit_barcode ?? product?.unit_barcode ?? product?.barcode ?? null,
    unitId: unitId == null ? null : String(unitId),
    unitName,
    unitSymbol: unitSymbol == null ? null : String(unitSymbol),
    costPerUnit: Number.isFinite(cost) ? cost : 0,
  };
}

export async function getStockInWarehouses(token: string, mode: StockInMode, contextUuid: string): Promise<StockInWarehouse[]> {
  const params = new URLSearchParams({ [mode === 'TENANT' ? 'tenantId' : 'unitUuid']: contextUuid });
  const rows = rowsOf(await apiRequest<any>(`/warehouses?${params.toString()}`, token));
  return rows.map((row) => ({ id: String(row?.id ?? row?.uuid ?? ''), name: String(row?.name ?? row?.warehouse_name ?? 'Gudang') })).filter((row) => row.id);
}

export async function getStockInProducts(token: string, mode: StockInMode, contextUuid: string, warehouseId: string): Promise<StockInProduct[]> {
  if (!warehouseId) return [];
  const params = scopeQuery(mode, contextUuid);
  params.set('warehouse_id', warehouseId);
  const products = rowsOf(await apiRequest<any>(`/products?${params.toString()}`, token));
  const options: StockInProduct[] = [];

  for (const product of products) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    if (variants.length > 0) {
      for (const variant of variants) {
        if (!variant?.id) continue;
        const stocks = Array.isArray(variant?.stocks) ? variant.stocks : [];
        if (!hasWarehouseStock(stocks, warehouseId)) continue;
        const option = toProduct(product, variant);
        if (option) options.push(option);
      }
      continue;
    }

    const stocks = Array.isArray(product?.stocks) ? product.stocks : Array.isArray(product?.inventory_stocks) ? product.inventory_stocks : [];
    if (!hasWarehouseStock(stocks, warehouseId)) continue;
    const option = toProduct(product, null);
    if (option) options.push(option);
  }

  return options;
}

function referenceFromNotes(value?: string | null) {
  if (!value) return null;
  return value.match(/Reference:\s*([^|]+)/i)?.[1]?.trim() ?? null;
}

function normalizeMovement(row: any): StockInRecord {
  const notes = row?.notes ?? row?.note ?? null;
  const quantity = Number(row?.quantity ?? 0);
  const unitCost = Number(row?.cost_per_unit ?? row?.cost_price ?? row?.unit_cost ?? 0);
  const product = row?.product ?? {};
  const variant = row?.variant ?? {};
  const warehouse = row?.warehouse ?? {};
  return {
    id: String(row?.id ?? row?.uuid ?? `${row?.product_id ?? 'movement'}-${row?.created_at ?? ''}`),
    productId: String(row?.product_id ?? product?.id ?? ''),
    productName: String(row?.product_name ?? product?.name ?? product?.product_name ?? row?.product_id ?? 'Produk'),
    variantName: row?.variant_name ?? variant?.name ?? null,
    warehouseId: row?.warehouse_id ?? warehouse?.id ?? null,
    warehouseName: row?.warehouse_name ?? warehouse?.name ?? null,
    quantity,
    reason: String(row?.movement_reason ?? row?.reason ?? row?.movement_type ?? 'Stock In'),
    movementDate: String(row?.movement_date ?? row?.created_at ?? ''),
    reference: row?.reference_number ?? row?.reference ?? referenceFromNotes(notes),
    note: notes,
    costPerUnit: Number.isFinite(unitCost) ? unitCost : 0,
    totalCost: Number.isFinite(unitCost) ? unitCost * quantity : 0,
  };
}

function normalizeMeta(meta: any, page: number, limit: number, count: number): StockInListMeta {
  const total = Number(meta?.total ?? count);
  return {
    page: Number(meta?.page ?? page),
    limit: Number(meta?.limit ?? limit),
    total,
    totalPages: Number(meta?.total_pages ?? meta?.totalPages ?? Math.ceil(total / limit)),
  };
}

export async function getStockInRecords(token: string, filters: StockInListParams) {
  const params = scopeQuery(filters.mode, filters.contextUuid);
  const dateRange = getStockInDateRange(filters.range);
  params.set('page', String(filters.page));
  params.set('limit', String(filters.limit));
  params.set('date_from', dateRange.dateFrom);
  params.set('date_to', dateRange.dateTo);
  if (filters.warehouseId) params.set('warehouse_id', filters.warehouseId);
  if (filters.reason) params.set('reason', filters.reason);
  if (filters.search.trim()) params.set('search', filters.search.trim());

  const payload: any = await apiRequest<any>(`/inventory/stock-in?${params.toString()}`, token);
  const body = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  const rows = rowsOf(body?.data ?? body?.items ?? (Array.isArray(payload?.data) ? payload.data : body));
  const meta = normalizeMeta(body?.meta ?? payload?.meta, filters.page, filters.limit, rows.length);
  return { records: rows.map(normalizeMovement), meta };
}

export async function createStockIn(token: string, mode: StockInMode, contextUuid: string, payload: CreateStockInPayload) {
  const scope = mode === 'TENANT' ? { tenant_id: contextUuid, unit_uuid: null } : { tenant_id: null, unit_uuid: contextUuid };
  return apiRequest<any>(`/inventory/stock-in?${scopeQuery(mode, contextUuid).toString()}`, token, {
    method: 'POST',
    body: JSON.stringify({ ...scope, ...payload }),
  });
}
