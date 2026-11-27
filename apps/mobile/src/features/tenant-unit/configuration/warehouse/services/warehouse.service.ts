import { apiRequest } from '@/lib/api';
import type { WarehouseDraft, WarehouseRecord, WarehouseScope } from '../types/warehouse.types';
import { normalizeWarehouses, normalizeWarehouseUnits } from '../utils/warehouse.utils';
const query = (scope: WarehouseScope) => `${scope.mode === 'TENANT' ? 'tenantId' : 'unitUuid'}=${encodeURIComponent(scope.contextUuid)}`;
const path = '/warehouses';
export async function getWarehouses(token: string, scope: WarehouseScope) { return normalizeWarehouses(await apiRequest<any>(`${path}?${query(scope)}`, token)); }
export async function getWarehouseUnits(token: string, scope: WarehouseScope) { const owner = scope.mode === 'TENANT' ? 'tenant' : 'unit'; return normalizeWarehouseUnits(await apiRequest<any>(`/product-unit-configuration/${owner}/${encodeURIComponent(scope.contextUuid)}/product-units/configuration`, token)); }
function payload(d: WarehouseDraft, scope: WarehouseScope) { return { tenant_id: scope.mode === 'TENANT' ? scope.contextUuid : null, unit_uuid: scope.mode === 'UNIT' ? scope.contextUuid : null, name: d.name.trim(), code: d.code.trim(), description: d.description.trim(), address: d.address.trim(), capacity: Number(d.capacity.replace(/\./g, '').replace(',', '.')) || 0, temperature: d.temperature.trim() ? Number(d.temperature.replace(',', '.')) : null, product_unit_id: d.productUnitId || null, is_active: d.isActive }; }
export async function saveWarehouse(token: string, scope: WarehouseScope, draft: WarehouseDraft, existing?: WarehouseRecord | null) { if (!draft.name.trim()) throw new Error('Nama gudang wajib diisi.'); if (!draft.address.trim()) throw new Error('Alamat gudang wajib diisi.'); return apiRequest(existing ? `${path}/${encodeURIComponent(existing.id)}` : path, token, { method: existing ? 'PUT' : 'POST', body: JSON.stringify(payload(draft, scope)) }); }
export async function deleteWarehouse(token: string, id: string) { return apiRequest(`${path}/${encodeURIComponent(id)}`, token, { method: 'DELETE' }); }
