import { apiRequest } from '@/lib/api';
import type { ProductUnitDraft, ProductUnitRecord, ProductUnitScope } from '../types/product-unit.types';
import { normalizeProductUnit } from '../utils/product-unit.utils';

const ownerPath = (scope: ProductUnitScope) => `/${scope.mode === 'TENANT' ? 'tenant' : 'unit'}/${encodeURIComponent(scope.contextUuid)}/product-units`;
const extractRows = (value: any): any[] => { const data = value?.data ?? value?.items ?? value; if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; return data && typeof data === 'object' && (data.id || data.uuid) ? [data] : []; };
const configurationPath = (scope: ProductUnitScope) => `/product-unit-configuration${ownerPath(scope)}/configuration`;
const customPath = (scope: ProductUnitScope) => `/product-unit-configuration${ownerPath(scope)}/custom`;
const defaultPath = (scope: ProductUnitScope) => `/product-unit-configuration${ownerPath(scope)}/default`;

export async function getProductUnits(token: string, scope: ProductUnitScope): Promise<ProductUnitRecord[]> {
  const result = await apiRequest<any>(configurationPath(scope), token);
  return extractRows(result).map(normalizeProductUnit);
}
export async function saveProductUnit(token: string, scope: ProductUnitScope, draft: ProductUnitDraft, records: ProductUnitRecord[], existing?: ProductUnitRecord | null) {
  if (!draft.name.trim()) throw new Error('Nama satuan wajib diisi.');
  const payload = { name: draft.name.trim(), symbol: draft.symbol.trim() || undefined, description: draft.description.trim() || undefined };
  if (!existing) return apiRequest(customPath(scope), token, { method: 'POST', body: JSON.stringify(payload) });
  const updated = records.map((item) => item.id === existing.id ? { ...item, name: payload.name, symbol: payload.symbol ?? null, description: payload.description ?? null } : item);
  return apiRequest(configurationPath(scope), token, { method: 'PUT', body: JSON.stringify({ unit_ids: updated.map((item) => ({ id: item.id, master_product_unit_id: item.masterProductUnitId ?? undefined, name: item.name, symbol: item.symbol || undefined, description: item.description || undefined })) }) });
}
export async function applyDefaultProductUnits(token: string, scope: ProductUnitScope) {
  const result = await apiRequest<any>(defaultPath(scope), token, { method: 'POST', body: JSON.stringify({}) });
  return extractRows(result).map(normalizeProductUnit);
}
export async function performProductUnitAction(token: string, scope: ProductUnitScope, record: ProductUnitRecord, action: 'toggle' | 'delete') {
  const path = `${configurationPath(scope)}/${encodeURIComponent(record.id)}${action === 'toggle' ? '/toggle' : ''}`;
  return apiRequest(path, token, { method: action === 'toggle' ? 'PATCH' : 'DELETE' });
}
