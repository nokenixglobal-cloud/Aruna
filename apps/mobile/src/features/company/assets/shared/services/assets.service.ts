//==================================================================
//apps\mobile\src\features\company\assets\services\assets.service.ts
//==================================================================
import { apiRequest } from '@/lib/api';
import type { AssetRecord, AssetsDashboardData } from '../types/assets.types';
import { unwrapAssetRows } from '../utils/assets.utils';

export type { AssetRecord, AssetsDashboardData } from '../types/assets.types';

export async function fetchAssetsDashboardData(token: string): Promise<AssetsDashboardData> {
  const [assetsResult, movementsResult, disposalsResult, picsResult, locationsResult, conditionsResult, statusesResult, categoriesResult, manpowerResult] = await Promise.allSettled([
    apiRequest<any>('/assets/company-assets', token),
    apiRequest<any>('/assets/location-history', token),
    apiRequest<any>('/assets/disposals', token),
    apiRequest<any>('/assets/assets-pic', token),
    apiRequest<any>('/assets/asset-locations', token),
    apiRequest<any>('/assets/asset-conditions', token),
    apiRequest<any>('/assets/asset-status', token),
    apiRequest<any>('/assets/asset-categories', token),
    apiRequest<any>('/company-hrd/manpower', token),
  ]);

  const warnings: string[] = [];
  const rows = (result: PromiseSettledResult<any>, label: string) => result.status === 'fulfilled' ? unwrapAssetRows(result.value) : (warnings.push(`${label} belum dapat dimuat.`), []);
  return {
    assets: rows(assetsResult, 'Data aset'), movements: rows(movementsResult, 'Riwayat mutasi aset'), disposals: rows(disposalsResult, 'Data disposal'),
    pics: rows(picsResult, 'Data PIC aset'), locations: rows(locationsResult, 'Lokasi aset'), conditions: rows(conditionsResult, 'Kondisi aset'),
    statuses: rows(statusesResult, 'Status aset'), categories: rows(categoriesResult, 'Kategori aset'), manpower: rows(manpowerResult, 'Data manpower'), warnings,
  };
}

export async function saveAssetRequest(path: string, token: string, method: 'POST' | 'PATCH', payload: Record<string, unknown>) {
  return apiRequest<any>(path, token, { method, body: JSON.stringify(payload) });
}

export async function deleteAssetRequest(path: string, token: string) {
  return apiRequest<any>(path, token, { method: 'DELETE' });
}
