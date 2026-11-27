//=================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\services\companyOwnership.service.ts
//=================================================================================================
import axios from '@/lib/axios';
import type { CompanyOwner, CompanyOwnerForm } from '../types/companyOwnership.types';

type CompanyOwnerApiRow = {
  id?: string | number;
  full_name?: string | null;
  ownership_role?: string | null;
  nik?: string | null;
  npwp?: string | null;
  address?: string | null;
  ownership_percentage?: string | number | null;
};

function normalizeRows(data: unknown): CompanyOwnerApiRow[] {
  if (Array.isArray(data)) return data as CompanyOwnerApiRow[];
  if (data && typeof data === 'object' && 'data' in data) {
    const nested = (data as { data?: unknown }).data;
    return Array.isArray(nested) ? nested as CompanyOwnerApiRow[] : [];
  }
  return [];
}

export async function getCompanyOwners(companyUuid: string): Promise<CompanyOwner[]> {
  const response = await axios.get(`/company/owners/${companyUuid}`);
  return normalizeRows(response.data).map((item) => ({
    id: String(item.id ?? ''),
    name: item.full_name ?? '',
    nik: item.nik ?? '',
    npwp: item.npwp ?? '',
    address: item.address ?? '',
    ownershipPercentage: item.ownership_percentage == null ? null : Number(item.ownership_percentage),
  }));
}

export async function createCompanyOwner(companyUuid: string, form: CompanyOwnerForm) {
  const nik = form.identityNumber.replace(/\D/g, '');
  const npwp = form.npwp.replace(/\D/g, '');
  if (!/^\d{16}$/.test(nik)) throw new Error('NIK harus terdiri dari 16 digit angka.');
  if (npwp && !/^\d{16}$/.test(npwp)) throw new Error('NPWP harus terdiri dari 16 digit angka.');
  const response = await axios.post(`/company/owners/${companyUuid}`, {
    full_name: form.name,
    nik,
    npwp: npwp || undefined,
    birth_place: form.birthPlace || undefined,
    birth_date: form.birthDate || undefined,
    address: form.address || undefined,
    ownership_role: 'PEMEGANG_SAHAM',
  });
  return response.data;
}

export async function deleteCompanyOwner(ownerId: string) {
  await axios.delete(`/company/owners/${ownerId}`);
}
