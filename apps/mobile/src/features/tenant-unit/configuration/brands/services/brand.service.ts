//===================================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\services\brand.service.ts
//===================================================================================
import { apiRequest } from '@/lib/api';
import type { BrandDraft, BrandScope } from '../types/brand.types';
import { normalizeBrandRows } from '../utils/brand.utils';

function ownerPath(scope: BrandScope) {
  return `products/${scope.mode === 'TENANT' ? 'tenant' : 'unit'}/${encodeURIComponent(scope.contextUuid)}/brands`;
}

export async function getBrands(token: string, scope: BrandScope) {
  const response = await apiRequest<unknown>(`/${ownerPath(scope)}/configuration`, token);
  return normalizeBrandRows(response);
}

export async function createCustomBrand(token: string, scope: BrandScope, draft: BrandDraft) {
  return apiRequest(`/${ownerPath(scope)}/custom`, token, {
    method: 'POST',
    body: JSON.stringify({ name: draft.name.trim(), kode: draft.kode.trim() || undefined, description: draft.description.trim() || null }),
  });
}

export async function updateBrand(token: string, scope: BrandScope, id: string, draft: BrandDraft, masterBrandId: string | null) {
  return apiRequest(`/${ownerPath(scope)}/configuration/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify({ name: draft.name.trim(), kode: draft.kode.trim() || undefined, description: draft.description.trim() || null, ...(masterBrandId ? { master_brand_id: masterBrandId } : {}) }),
  });
}

export async function applyDefaultBrands(token: string, scope: BrandScope) {
  const response = await apiRequest<unknown>(`/${ownerPath(scope)}/default`, token, { method: 'POST' });
  return normalizeBrandRows(response);
}

export async function deleteBrand(token: string, scope: BrandScope, id: string) {
  return apiRequest(`/${ownerPath(scope)}/configuration/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
}
