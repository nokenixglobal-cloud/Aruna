//=======================================================================================
//
//=======================================================================================
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { TenantIdentity, TenantIdentityUpdatePayload, TenantRegion, TenantRegionLevel } from '../types/tenant-identity.types';

function unwrapData<T>(value: any): T {
  return (value?.data ?? value) as T;
}

export async function getTenantIdentity(token: string, tenantId: string): Promise<TenantIdentity> {
  const response = await apiRequest<any>(`/tenant/${encodeURIComponent(tenantId)}`, token, { cache: 'no-store' });
  return unwrapData<TenantIdentity>(response);
}

export async function updateTenantIdentity(token: string, tenantId: string, payload: TenantIdentityUpdatePayload): Promise<void> {
  await apiRequest(`/tenant/${encodeURIComponent(tenantId)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function uploadTenantLogo(token: string, asset: { uri: string; name: string; mimeType?: string | null }): Promise<string> {
  const body = new FormData();
  body.append('file', { uri: asset.uri, name: asset.name, type: asset.mimeType || 'image/jpeg' } as any);
  const response = await apiRequest<any>('/upload/tenants-logo', token, { method: 'POST', body });
  let url = response?.url ?? response?.data?.url;
  if (typeof url !== 'string' || !url.trim()) throw new Error('URL logo tidak ditemukan dari hasil upload.');
  if (!/^https?:\/\//i.test(url)) url = `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
  return url;
}

export async function getTenantRegions(level: TenantRegionLevel, parentId?: string | null, token?: string | null): Promise<TenantRegion[]> {
  const query = level === 'provinsi' ? '' : `?${level === 'kabupaten' ? 'provinsi_id' : level === 'kecamatan' ? 'kabupaten_id' : 'kecamatan_id'}=${encodeURIComponent(parentId ?? '')}`;
  const response = await apiRequest<any>(`/wilayah/${level}${query}`, token ?? undefined, { cache: 'no-store' });
  const rows = unwrapData<any[]>(response);
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => ({ id: String(row?.id ?? ''), name: String(row?.name ?? '') })).filter((row) => row.id && row.name);
}
