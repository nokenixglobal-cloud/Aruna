//=============================================================================================
//apps\mobile\src\features\tenant-unit\assembled-products\services\assembledProducts.service.ts
//=============================================================================================
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { AssembledMasters, AssembledOption, AssembledProduct, AssembledScope, Costing, MaterialDraft, AssembledMedia } from '../types/assembledProduct.types';
import { normalizeAssembled, unwrapEntity, unwrapRows } from '../utils/assembledProduct.utils';

function params(scope: AssembledScope) { const query = new URLSearchParams(); query.set(scope.mode === 'TENANT' ? 'tenant_id' : 'unit_uuid', scope.entityId); return query.toString(); }
function optionRows(rows: any[]): AssembledOption[] { return rows.map((item) => ({ id: String(item?.id ?? item?.uuid ?? ''), name: String(item?.name ?? item?.label ?? item?.nama ?? ''), symbol: item?.code ?? item?.symbol ?? null, categoryId: item?.product_category_configuration_id ? String(item.product_category_configuration_id) : null, price: Number(item?.price ?? item?.cost_price ?? 0), unitName: item?.unit_name ?? item?.unit?.name })).filter((item) => item.id && item.name); }
export function mediaUrl(value?: string | null) { if (!value) return null; if (/^(https?:|data:|blob:)/i.test(value)) return value; return `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`; }
export async function getAssembledProducts(token: string, scope: AssembledScope): Promise<AssembledProduct[]> { const result = await apiRequest<any>(`/assembled-products?${params(scope)}`, token); return unwrapRows(result).map(normalizeAssembled).filter((item: AssembledProduct) => item.id); }
export async function getAssembledProduct(token: string, scope: AssembledScope, id: string): Promise<AssembledProduct> { return normalizeAssembled(unwrapEntity(await apiRequest<any>(`/assembled-products/${encodeURIComponent(id)}?${params(scope)}`, token))); }
export async function loadAssembledMasters(token: string, scope: AssembledScope): Promise<AssembledMasters> {
  const owner = scope.mode === 'TENANT' ? `tenant/${encodeURIComponent(scope.entityId)}` : `unit/${encodeURIComponent(scope.entityId)}`;
  const paths = [`/productions/product-categories-configuration?${params(scope)}`, `/productions/product-types-configuration?${params(scope)}`, `/products/${owner}/brands/configuration`, `/product-unit-configuration/${owner}/product-units/configuration`, `/products?${params(scope)}`];
  const loaded = await Promise.all(paths.map(async (path) => { try { return await apiRequest<any>(path, token); } catch { return null; } }));
  const materialRows = unwrapRows(loaded[4]).flatMap((product: any) => {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    if (!variants.length) return [{ id: String(product.id), name: String(product.name ?? 'Produk'), price: Number(product.cost_price ?? product.price ?? 0), unitName: product.base_unit?.name ?? product.unit_name ?? '' }];
    return variants.map((variant: any) => ({ id: `${product.id}::${variant.id}`, name: `${product.name} · ${variant.name ?? variant.variant_name ?? variant.code ?? 'Varian'}`, price: Number(variant.cost_price ?? variant.price ?? 0), unitName: variant.units?.find((unit: any) => unit.is_base)?.name ?? product.unit_name ?? '' }));
  });
  const materials = materialRows.map((item: any) => ({ ...item, productId: item.id.split('::')[0], variantId: item.id.split('::')[1] } as AssembledOption));
  return { categories: optionRows(unwrapRows(loaded[0])), types: optionRows(unwrapRows(loaded[1])), brands: optionRows(unwrapRows(loaded[2])), units: optionRows(unwrapRows(loaded[3])), materials };
}
function buildPayload(values: any, scope: AssembledScope, materials: MaterialDraft[], costing: Costing, gallery: AssembledMedia[], includeOwnership: boolean) {
  const body: any = { name: values.name.trim(), product_category_id: values.categoryId || null, product_type_id: values.typeId, brand_id: values.brandId || null, production_type: values.productionType, product_unit_id: values.unitId || null, short_description: values.shortDescription.trim() || null, description: values.description.trim() || null, materials: materials.filter((item) => item.product_id && Number(item.quantity) > 0).map((item) => ({ product_id: item.product_id, ...(item.variant_id ? { variant_id: item.variant_id } : {}), quantity: Number(item.quantity), cost_per_unit: Number(item.cost_per_unit) || 0, unit_name: item.unit_name || null })), costing, gallery: gallery.filter((item) => item.remote).map((item) => item.uri), image_url: gallery.find((item) => item.remote)?.uri ?? null };
  if (includeOwnership) body[scope.mode === 'TENANT' ? 'tenant_id' : 'unit_uuid'] = scope.entityId;
  return body;
}
export async function saveAssembledProduct(token: string, scope: AssembledScope, values: any, materials: MaterialDraft[], costing: Costing, gallery: AssembledMedia[], id?: string, files: AssembledMedia[] = []) {
  const payload = buildPayload(values, scope, materials, costing, gallery, !id);
  const result = id ? await apiRequest<any>(`/assembled-products/${encodeURIComponent(id)}?${params(scope)}`, token, { method: 'PUT', body: JSON.stringify(payload) }) : await apiRequest<any>('/assembled-products', token, { method: 'POST', body: JSON.stringify(payload) });
  const assembledId = String(result?.data?.id ?? result?.id ?? id ?? '');
  if (!assembledId) throw new Error('ID produk rakitan tidak diterima dari server.');
  if (files.length) {
    const form = new FormData();
    files.forEach((file) => form.append('files', { uri: file.uri, name: file.name, type: file.mimeType || 'image/jpeg' } as any));
    await apiRequest(`/upload/assembled-product-images?assembledProductId=${encodeURIComponent(assembledId)}`, token, { method: 'POST', body: form });
  }
  return assembledId;
}
export async function setAssembledProductState(token: string, scope: AssembledScope, id: string, action: 'publish' | 'unpublish' | 'toggle-active' | 'delete') { const method = action === 'delete' ? 'DELETE' : 'PUT'; await apiRequest(`/assembled-products/${encodeURIComponent(id)}${action === 'delete' ? '' : `/${action}`}?${params(scope)}`, token, { method }); }
