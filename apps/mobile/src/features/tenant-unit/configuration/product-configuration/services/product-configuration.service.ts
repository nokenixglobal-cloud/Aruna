import { apiRequest } from '@/lib/api';
import type { ProductConfigurationDraft, ProductConfigurationScope, ProductCategoryRecord, ProductTypeRecord } from '../types/product-configuration.types';
import { generatedCode, normalizeCategory, normalizeType } from '../utils/product-configuration.utils';

const records = (value: any): any[] => { const data = value?.data ?? value?.items ?? value; if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; return data && typeof data === 'object' ? [data] : []; };
const owner = (scope: ProductConfigurationScope) => scope.mode === 'TENANT' ? { tenant_id: scope.contextUuid, company_id: null, unit_uuid: null } : { tenant_id: null, company_id: scope.companyId, unit_uuid: scope.contextUuid };
const queryString = (scope: ProductConfigurationScope) => { const query = new URLSearchParams(); if (scope.mode === 'TENANT') query.set('tenant_id', scope.contextUuid); else { if (scope.companyId) query.set('company_id', scope.companyId); query.set('unit_uuid', scope.contextUuid); } return query.toString(); };

export async function loadProductConfiguration(token: string, scope: ProductConfigurationScope) {
  const query = queryString(scope);
  const [categoryResponse, typeResponse] = await Promise.all([
    apiRequest<any>(`/productions/product-categories-configuration?${query}`, token),
    apiRequest<any>(`/productions/product-types-configuration?${query}`, token),
  ]);
  return { categories: records(categoryResponse).map(normalizeCategory), types: records(typeResponse).map(normalizeType) };
}

function payload(draft: ProductConfigurationDraft) { return { name: draft.name.trim(), code: generatedCode(draft.code, draft.name), icon: draft.icon || 'package', description: draft.description.trim() || null }; }

export async function saveProductCategory(token: string, scope: ProductConfigurationScope, draft: ProductConfigurationDraft, existing?: ProductCategoryRecord | null) {
  if (!draft.name.trim()) throw new Error('Nama kategori wajib diisi.');
  if (scope.mode === 'UNIT' && !scope.companyId) throw new Error('Data company belum tersedia untuk menyimpan konfigurasi unit.');
  return apiRequest(existing ? `/productions/product-categories-configuration/${encodeURIComponent(existing.id)}` : `/productions/product-categories-configuration?${queryString(scope)}`, token, {
    method: existing ? 'PUT' : 'POST',
    body: JSON.stringify(existing ? payload(draft) : { ...owner(scope), is_custom: true, master_product_category_id: null, is_active: true, sort_order: 0, ...payload(draft) }),
  });
}

export async function saveProductType(token: string, scope: ProductConfigurationScope, category: ProductCategoryRecord, draft: ProductConfigurationDraft, existing?: ProductTypeRecord | null) {
  if (!draft.name.trim()) throw new Error('Nama jenis produk wajib diisi.');
  if (scope.mode === 'UNIT' && !scope.companyId) throw new Error('Data company belum tersedia untuk menyimpan konfigurasi unit.');
  const body = { ...(existing ? {} : owner(scope)), product_category_configuration_id: category.id, ...(existing ? {} : { is_custom: true, master_product_type_id: null, is_active: true, sort_order: 0 }), ...payload(draft) };
  return apiRequest(existing ? `/productions/product-types-configuration/${encodeURIComponent(existing.id)}` : `/productions/product-types-configuration?${queryString(scope)}`, token, { method: existing ? 'PUT' : 'POST', body: JSON.stringify(body) });
}

export async function toggleProductConfiguration(token: string, kind: 'category' | 'type', id: string) {
  const path = kind === 'category' ? 'product-categories-configuration' : 'product-types-configuration';
  return apiRequest(`/productions/${path}/${encodeURIComponent(id)}/toggle`, token, { method: 'PATCH' });
}

export async function deleteProductConfiguration(token: string, kind: 'category' | 'type', id: string) {
  const path = kind === 'category' ? 'product-categories-configuration' : 'product-types-configuration';
  return apiRequest(`/productions/${path}/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
}

export async function applyDefaultProductConfiguration(token: string, scope: ProductConfigurationScope) {
  if (scope.mode === 'UNIT' && !scope.companyId) throw new Error('Data company belum tersedia untuk menerapkan konfigurasi unit.');
  const [masterCategoryResponse, masterTypeResponse] = await Promise.all([
    apiRequest<any>('/master/product-categories', token),
    apiRequest<any>('/master/product-types', token),
  ]);
  const masterCategories = records(masterCategoryResponse);
  const masterTypes = records(masterTypeResponse);
  let current = await loadProductConfiguration(token, scope);
  for (const master of masterCategories) {
    if (current.categories.some((item) => !item.isCustom && String(item.masterCategoryId) === String(master.id))) continue;
    await apiRequest(`/productions/product-categories-configuration?${queryString(scope)}`, token, { method: 'POST', body: JSON.stringify({ ...owner(scope), master_product_category_id: master.id, is_custom: false, code: master.code ?? '', name: master.name ?? '', description: master.description ?? null, icon: master.icon ?? null, is_active: master.is_active ?? true, sort_order: Number(master.sort_order ?? 0) }) });
  }
  current = await loadProductConfiguration(token, scope);
  for (const master of masterTypes) {
    const masterCategoryId = master.product_category_id ?? master.productCategoryId;
    const category = current.categories.find((item) => !item.isCustom && String(item.masterCategoryId) === String(masterCategoryId));
    if (!category || current.types.some((item) => !item.isCustom && String(item.masterTypeId) === String(master.id))) continue;
    await apiRequest(`/productions/product-types-configuration?${queryString(scope)}`, token, { method: 'POST', body: JSON.stringify({ ...owner(scope), product_category_configuration_id: category.id, master_product_type_id: master.id, is_custom: false, code: master.code ?? '', name: master.name ?? '', description: master.description ?? null, icon: master.icon ?? null, is_active: master.is_active ?? true, sort_order: Number(master.sort_order ?? 0) }) });
  }
}

export type { ProductCategoryRecord, ProductTypeRecord };
