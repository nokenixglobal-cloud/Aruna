//===============================================================================================
//apps\mobile\src\features\company\company-profile\struktur\services\company-structure.service.ts
//===============================================================================================
import { apiRequest } from '@/lib/api';
import type { CompanyPosition } from '../types/company-position.types';

function unwrapRows(value: any): any[] {
  const rows = value?.data?.data ?? value?.data ?? value;
  return Array.isArray(rows) ? rows : [];
}

export async function fetchCompanyStructure(token: string): Promise<{ positions: CompanyPosition[]; units: any[] }> {
  const [positionResult, companyResult] = await Promise.allSettled([
    apiRequest<any>('/company-hrd/struktur-posisi', token, { cache: 'no-store' }),
    apiRequest<any>('/core/company/me', token, { cache: 'no-store' }),
  ]);
  if (positionResult.status === 'rejected') throw positionResult.reason;
  const company = companyResult.status === 'fulfilled' ? companyResult.value?.data?.data ?? companyResult.value?.data ?? companyResult.value : null;
  return { positions: unwrapRows(positionResult.value) as CompanyPosition[], units: Array.isArray(company?.units) ? company.units : [] };
}
