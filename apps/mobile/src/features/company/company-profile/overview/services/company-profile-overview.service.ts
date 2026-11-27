//======================================================================================================
//apps\mobile\src\features\company\company-profile\overview\services\company-profile-overview.service.ts
//======================================================================================================
import { apiRequest } from '@/lib/api';

export type CompanyProfileRecord = Record<string, any>;
export type CompanyProfileSummary = { company: CompanyProfileRecord | null; units: CompanyProfileRecord[]; assets: CompanyProfileRecord[]; positions: CompanyProfileRecord[]; warnings: string[] };
function unwrapObject(value: any): CompanyProfileRecord | null { const candidate = value?.data?.data ?? value?.data ?? value; return candidate && typeof candidate === 'object' && !Array.isArray(candidate) ? candidate : null; }
function unwrapRows(value: any): CompanyProfileRecord[] { const candidates = [value, value?.data, value?.data?.data, value?.items, value?.data?.items, value?.rows, value?.data?.rows]; return candidates.find(Array.isArray) ?? []; }
export async function fetchCompanyProfileSummary(token: string): Promise<CompanyProfileSummary> {
  const [companyResult, assetResult, positionResult] = await Promise.allSettled([
    apiRequest<any>('/core/company/me', token, { cache: 'no-store' }),
    apiRequest<any>('/assets/company-assets', token, { cache: 'no-store' }),
    apiRequest<any>('/company-hrd/struktur-posisi', token, { cache: 'no-store' }),
  ]);
  const warnings: string[] = [];
  const company = companyResult.status === 'fulfilled' ? unwrapObject(companyResult.value) : (warnings.push('Identitas perusahaan belum dapat dimuat.'), null);
  const assets = assetResult.status === 'fulfilled' ? unwrapRows(assetResult.value) : (warnings.push('Data aset dan fasilitas belum dapat dimuat.'), []);
  const positions = positionResult.status === 'fulfilled' ? unwrapRows(positionResult.value) : (warnings.push('Struktur organisasi belum dapat dimuat.'), []);
  return { company, units: Array.isArray(company?.units) ? company.units : [], assets, positions, warnings };
}
