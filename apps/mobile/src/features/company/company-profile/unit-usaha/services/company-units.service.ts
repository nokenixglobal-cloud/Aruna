//=============================================================================================
//apps\mobile\src\features\company\company-profile\unit-usaha\services\company-units.service.ts
//=============================================================================================
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { CompanyUnit, CompanyUnitAddressLookup, CompanyUnitRegion, CompanyUnitRegionLevel } from '../types/company-unit.types';

function unwrap(value: any) { return value?.data?.data ?? value?.data ?? value; }
function resolveMedia(value?: string | null, folder: 'unit-logo' | 'unit-banner' = 'unit-logo') {
  const path = value?.trim(); if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (/^\/?uploads\//i.test(path)) return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`;
  if (path.startsWith('/')) return `${API_ORIGIN}${path}`;
  return `${API_ORIGIN}/uploads/${folder}/${path}`;
}
export async function fetchCompanyUnits(token: string): Promise<CompanyUnit[]> {
  const response = await apiRequest<any>('/core/company/me', token, { cache: 'no-store' });
  const company = unwrap(response);
  return Array.isArray(company?.units) ? company.units.map((unit: CompanyUnit) => ({ ...unit, unit_logo: resolveMedia(unit.unit_logo), banner: resolveMedia(unit.banner, 'unit-banner') })) : [];
}
export async function updateCompanyUnit(token: string, unitId: string, payload: Partial<CompanyUnit>) {
  const response = await apiRequest<any>(`/company-units/${encodeURIComponent(unitId)}`, token, { method: 'PUT', body: JSON.stringify(payload) });
  return unwrap(response);
}
export async function uploadCompanyUnitLogo(token: string, unitId: string, asset: { uri: string; name: string; mimeType?: string | null }) {
  const body = new FormData(); body.append('file', { uri: asset.uri, name: asset.name, type: asset.mimeType || 'image/jpeg' } as any); body.append('type', 'logo');
  const response = await apiRequest<any>(`/company-units/${encodeURIComponent(unitId)}/upload-media`, token, { method: 'POST', body });
  const media = unwrap(response); return resolveMedia(media?.unit_logo ?? media?.logo_url ?? media?.url ?? media?.path ?? media?.filename);
}

export async function fetchCompanyUnitRegions(token: string | null, level: CompanyUnitRegionLevel, parentId?: string | null): Promise<CompanyUnitRegion[]> {
  if (!token || (level !== 'provinsi' && !parentId)) return [];
  const query = level === 'provinsi' ? '' : `?${level === 'kabupaten' ? 'provinsi_id' : level === 'kecamatan' ? 'kabupaten_id' : 'kecamatan_id'}=${encodeURIComponent(parentId ?? '')}`;
  const response = await apiRequest<any>(`/wilayah/${level}${query}`, token, { cache: 'no-store' });
  const result = unwrap(response);
  return (Array.isArray(result) ? result : []).map((item: any) => ({ id: String(item.id ?? ''), name: String(item.name ?? '') })).filter((item: CompanyUnitRegion) => item.id && item.name);
}

export async function reverseGeocodeCompanyUnit(token: string, unitId: string, latitude: number, longitude: number): Promise<CompanyUnitAddressLookup> {
  return apiRequest<CompanyUnitAddressLookup>(`/company-units/${encodeURIComponent(unitId)}/reverse-geocode?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`, token, { cache: 'no-store' });
}
