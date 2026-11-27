import type { ProductUnitDraft, ProductUnitRecord } from '../types/product-unit.types';
export function normalizeProductUnit(row: any): ProductUnitRecord {
  const active = row?.is_active ?? row?.isActive;
  return { id: String(row?.id ?? row?.uuid ?? ''), name: String(row?.name ?? ''), symbol: String(row?.symbol ?? ''), description: String(row?.description ?? ''), isActive: active == null ? true : active === true || active === 1 || active === '1' || active === 'true', masterProductUnitId: row?.master_product_unit_id ?? row?.masterProductUnitId ?? null };
}
export function productUnitDraft(record?: ProductUnitRecord | null): ProductUnitDraft { return record ? { name: record.name, symbol: record.symbol, description: record.description } : { name: '', symbol: '', description: '' }; }
