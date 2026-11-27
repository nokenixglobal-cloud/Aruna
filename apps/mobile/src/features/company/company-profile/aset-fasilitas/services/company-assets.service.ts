//==================================================================================================
//apps\mobile\src\features\company\company-profile\aset-fasilitas\services\company-assets.service.ts
//==================================================================================================
import { apiRequest } from '@/lib/api';
import type { CompanyAsset } from '../types/company-asset.types';

export async function fetchCompanyAssets(token: string): Promise<CompanyAsset[]> {
  const response = await apiRequest<any>('/assets/company-assets', token, { cache: 'no-store' });
  const rows = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(rows) ? rows as CompanyAsset[] : [];
}
