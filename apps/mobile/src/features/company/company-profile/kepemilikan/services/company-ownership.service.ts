//==================================================================================================
//apps\mobile\src\features\company\company-profile\kepemilikan\services\company-ownership.service.ts
//==================================================================================================
import { apiRequest } from '@/lib/api';
import type { CompanyOwner, CompanyOwnerForm } from '../types/company-owner.types';

function unwrapRows(value: any): any[] { const rows = value?.data?.data ?? value?.data ?? value; return Array.isArray(rows) ? rows : []; }
export async function fetchCompanyOwners(token: string, companyId: string): Promise<CompanyOwner[]> {
  const response = await apiRequest<any>(`/company/owners/${encodeURIComponent(companyId)}`, token, { cache: 'no-store' });
  return unwrapRows(response).map((row) => ({ id: String(row.id), name: String(row.full_name ?? row.name ?? ''), nik: row.nik ?? '', npwp: row.npwp ?? '', address: row.address ?? '', birth_place: row.birth_place ?? '', birth_date: row.birth_date ?? '' }));
}
export async function createCompanyOwner(token: string, companyId: string, form: CompanyOwnerForm) {
  const nik = form.identityNumber.replace(/\D/g, '');
  const npwp = form.npwp.replace(/\D/g, '');
  if (!/^\d{16}$/.test(nik)) throw new Error('NIK harus terdiri dari 16 digit angka.');
  if (npwp && !/^\d{16}$/.test(npwp)) throw new Error('NPWP harus terdiri dari 16 digit angka.');
  return apiRequest(`/company/owners/${encodeURIComponent(companyId)}`, token, { method: 'POST', body: JSON.stringify({ full_name: form.name.trim(), ownership_role: 'PEMEGANG_SAHAM', nik, npwp: npwp || undefined, birth_place: form.birthPlace.trim() || undefined, birth_date: form.birthDate || undefined, address: form.address.trim() || undefined }) });
}
export async function deleteCompanyOwner(token: string, id: string) { await apiRequest(`/company/owners/${encodeURIComponent(id)}`, token, { method: 'DELETE' }); }
