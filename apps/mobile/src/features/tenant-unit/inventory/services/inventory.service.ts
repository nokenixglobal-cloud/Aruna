//============================================================================
//apps\mobile\src\features\tenant-unit\inventory\services\inventory.service.ts
//============================================================================
import { apiRequest } from '@/lib/api';
import type { InventoryArea, InventoryBalanceSummary, InventoryMode, InventoryMovement, InventoryProductOption, InventoryWarehouse, StockOpname } from '../types/inventory.types';

const rowsOf = (value: any): any[] => {
  for (let i = 0; i < 5 && value; i += 1) {
    if (Array.isArray(value)) return value;
    value = value.data ?? value.items ?? value.rows ?? value.movements ?? value.products ?? value.results;
  }
  return [];
};
const dataOf = (value: any) => value?.data ?? value;
const scopeQuery = (mode: InventoryMode, contextUuid: string) => mode === 'TENANT' ? `tenant_id=${encodeURIComponent(contextUuid)}` : `unit_uuid=${encodeURIComponent(contextUuid)}`;

export async function getInventoryBalances(token: string, mode: InventoryMode, contextUuid: string) {
  const response = dataOf(await apiRequest<any>(`/stock-balances?${scopeQuery(mode, contextUuid)}`, token));
  const source = response?.summary ?? response ?? {};
  const summary: InventoryBalanceSummary = { totalProduct: Number(source.totalProduct ?? source.total_product ?? 0), totalVariant: Number(source.totalVariant ?? source.total_variant ?? 0), lowStock: Number(source.lowStock ?? source.low_stock ?? 0), stockIn: Number(source.stockIn ?? source.stock_in ?? 0), stockOut: Number(source.stockOut ?? source.stock_out ?? 0), inventoryValue: Number(source.inventoryValue ?? source.inventory_value ?? 0) };
  return { summary, criticalItems: response?.criticalItems ?? response?.critical_items ?? [], activities: response?.activities ?? [] };
}

export async function getWarehouses(token: string, mode: InventoryMode, contextUuid: string): Promise<InventoryWarehouse[]> {
  const query = mode === 'TENANT' ? `tenantId=${encodeURIComponent(contextUuid)}` : `unitUuid=${encodeURIComponent(contextUuid)}`;
  return rowsOf(await apiRequest<any>(`/warehouses?${query}`, token)).map((item) => ({ id: String(item.id ?? item.uuid ?? ''), name: String(item.name ?? item.warehouse_name ?? 'Gudang') })).filter((item) => item.id);
}

export async function getInventoryProducts(token: string, mode: InventoryMode, contextUuid: string, warehouseId?: string): Promise<InventoryProductOption[]> {
  const query = new URLSearchParams(scopeQuery(mode, contextUuid));
  if (warehouseId) query.set('warehouse_id', warehouseId);
  const raw = rowsOf(await apiRequest<any>(`/products?${query}`, token));
  return raw.flatMap((item) => {
    const variants = Array.isArray(item.variants) && item.variants.length ? item.variants : [null];
    return variants.map((variant: any) => {
      const units = Array.isArray(variant?.units) ? variant.units : Array.isArray(item.units) ? item.units : [];
      const baseUnit = units.find((unit: any) => unit.is_base) ?? units[0];
      const stocks = variant?.stocks ?? item.stocks ?? item.inventory_stocks;
      const stock = Array.isArray(stocks) ? stocks.filter((row: any) => !warehouseId || String(row.warehouse_id ?? row.warehouse?.id) === warehouseId).reduce((sum: number, row: any) => sum + Number(row.qty ?? row.quantity ?? row.stock_quantity ?? 0), 0) : Number(variant?.stock ?? item.stock ?? 0);
      return { id: String(variant?.id ?? item.id ?? item.product_id ?? ''), productId: String(item.id ?? item.product_id ?? ''), variantId: variant ? String(variant.id) : undefined, name: String(variant?.name ? `${item.name ?? item.product_name} · ${variant.name}` : item.name ?? item.product_name ?? 'Produk'), unitId: String(baseUnit?.unit_id ?? baseUnit?.id ?? item.base_unit_id ?? '') || undefined, unitName: String(baseUnit?.symbol ?? baseUnit?.unit_symbol ?? baseUnit?.name ?? item.unit_symbol ?? item.unit_name ?? item.unit ?? 'Pcs'), barcode: variant?.barcode ?? item.barcode ?? undefined, stock, costPrice: Number(baseUnit?.cost_price ?? variant?.cost_price ?? item.cost_price ?? 0) };
    }).filter((product: InventoryProductOption) => product.id && product.productId);
  });
}

function mapMovement(item: any, direction: 'IN' | 'OUT'): InventoryMovement {
  return { id: String(item.id ?? item.uuid ?? `${item.product_id}-${item.created_at ?? 'row'}`), productName: String(item.product_name ?? item.product?.name ?? item.product?.product_name ?? item.product_id ?? 'Produk'), variantName: item.variant_name ?? item.variant?.name ?? undefined, warehouseName: item.warehouse_name ?? item.warehouse?.name ?? undefined, direction, reason: String(item.movement_reason ?? item.reason ?? item.movement_type ?? (direction === 'IN' ? 'Stok masuk' : 'Stok keluar')), quantity: Number(item.quantity ?? 0), before: Number(item.qty_before ?? 0), after: Number(item.qty_after ?? 0), date: String(item.movement_date ?? item.created_at ?? ''), note: item.notes ?? item.note ?? undefined, reference: item.reference_number ?? item.reference_id ?? undefined };
}

export async function getMovementRecords(token: string, mode: InventoryMode, contextUuid: string, area: InventoryArea, search = ''): Promise<InventoryMovement[]> {
  const path = area === 'stock-history' ? '/inventory/stock-history' : `/inventory/${area}`;
  const query = new URLSearchParams({ [mode === 'TENANT' ? 'tenant_id' : 'unit_uuid']: contextUuid, page: '1', limit: '50' });
  if (search.trim()) query.set('search', search.trim());
  const payload = dataOf(await apiRequest<any>(`${path}?${query}`, token));
  const fallback = area === 'stock-in' ? 'IN' : 'OUT';
  return rowsOf(payload).map((item) => mapMovement(item, area === 'stock-history' ? (String(item.movement_direction).toUpperCase() === 'IN' ? 'IN' : 'OUT') : fallback));
}

export async function saveMovement(token: string, mode: InventoryMode, contextUuid: string, area: 'stock-in' | 'stock-out', value: { warehouseId: string; items: Array<{ product: InventoryProductOption; quantity: number; costPrice?: number }>; reason: string; date: string; reference?: string; note?: string }) {
  const scope = mode === 'TENANT' ? { tenant_id: contextUuid, unit_uuid: null } : { tenant_id: null, unit_uuid: contextUuid };
  const items = value.items.map((line) => ({ product_id: line.product.productId, variant_id: line.product.variantId ?? null, warehouse_id: value.warehouseId, quantity: line.quantity, unit_id: line.product.unitId ?? null, ...(area === 'stock-in' ? { cost_per_unit: line.costPrice } : {}), note: value.note }));
  return apiRequest(`/inventory/${area}?${scopeQuery(mode, contextUuid)}`, token, { method: 'POST', body: JSON.stringify({ ...scope, warehouse_id: value.warehouseId, reason: value.reason, movement_date: value.date, reference_number: value.reference || undefined, note: value.note || undefined, items }) });
}

export async function getStockOpnames(token: string, mode: InventoryMode, contextUuid: string): Promise<StockOpname[]> {
  const query = new URLSearchParams({ [mode === 'TENANT' ? 'tenant_id' : 'unit_uuid']: contextUuid, page: '1', limit: '50' });
  const payload = dataOf(await apiRequest<any>(`/inventory/stock-opname?${query}`, token));
  return rowsOf(payload).map((item) => ({ id: String(item.id), warehouseName: item.warehouse_name ?? item.warehouse?.name, date: String(item.opname_date ?? item.created_at ?? ''), status: String(item.status ?? 'draft'), notes: item.notes, itemCount: Number(item.items?.length ?? item.item_count ?? 0), differenceCount: Number(item.difference_count ?? item.items?.filter((row: any) => Number(row.difference_qty) !== 0).length ?? 0) }));
}

export async function createStockOpname(token: string, mode: InventoryMode, contextUuid: string, value: { warehouseId: string; items: Array<{ product: InventoryProductOption; counted: number }>; date: string; notes?: string }) {
  const scope = mode === 'TENANT' ? { tenant_id: contextUuid, unit_uuid: null } : { tenant_id: null, unit_uuid: contextUuid };
  const items = value.items.map((line) => ({ product_id: line.product.productId, variant_id: line.product.variantId ?? null, system_qty: line.product.stock ?? 0, counted_qty: line.counted, notes: value.notes }));
  return apiRequest('/inventory/stock-opname', token, { method: 'POST', body: JSON.stringify({ ...scope, warehouse_id: value.warehouseId, opname_date: value.date, status: 'draft', notes: value.notes, items }) });
}

export async function finalizeStockOpname(token: string, mode: InventoryMode, contextUuid: string, id: string) {
  return apiRequest(`/inventory/stock-opname/${encodeURIComponent(id)}/finalize?${scopeQuery(mode, contextUuid)}`, token, { method: 'POST' });
}
