//===============================================================================================
//apps\mobile\src\features\company\company-profile\legalitas\services\company-legality.service.ts
//===============================================================================================
import { apiRequest } from '@/lib/api';
import { File as ExpoFile } from 'expo-file-system';
import type { CompanyLegality, CompanyLegalityForm, CompanyLegalityType } from '../types/company-legality.types';

function unwrapRows(value: any) { const rows = value?.data?.data ?? value?.data ?? value; return Array.isArray(rows) ? rows : []; }
export async function fetchCompanyLegalities(token: string): Promise<CompanyLegality[]> { const response = await apiRequest<any>('/company/legalitas', token, { cache: 'no-store' }); return unwrapRows(response) as CompanyLegality[]; }
export async function fetchCompanyLegalityTypes(token: string): Promise<CompanyLegalityType[]> { const response = await apiRequest<any>('/company/legalitas-types', token, { cache: 'no-store' }); return unwrapRows(response).map((item) => ({ id: String(item.id ?? item.name), name: String(item.name ?? item.nama ?? '') })).filter((item) => item.name); }
export async function uploadCompanyLegalityFile(token: string, asset: { uri: string; name: string; mimeType?: string | null }) {
  const body = new FormData();
  const localFile = new ExpoFile(asset.uri);
  body.append('file', {
    name: asset.name,
    type: asset.mimeType || 'application/octet-stream',
    bytes: () => localFile.bytes(),
  } as any);
  const response = await apiRequest<any>('/upload/company-legalitas', token, { method: 'POST', body });
  return String(response?.url ?? response?.path ?? response?.filePath ?? response?.data?.url ?? response?.data?.path ?? '');
}
export async function createCompanyLegality(token: string, form: CompanyLegalityForm, fileUrl?: string | null) {
  return apiRequest('/company/legalitas', token, { method: 'POST', body: JSON.stringify({ nama: form.nama, nomor: form.nomor || null, tanggal_terbit: form.tanggal_terbit || null, tanggal_berakhir: form.tanggal_berakhir || null, instansi_penerbit: form.instansi_penerbit || null, nama_notaris: form.nama_notaris || null, kedudukan_notaris: form.kedudukan_notaris || null, klasifikasi: form.klasifikasi || null, kualifikasi: form.kualifikasi || null, keterangan: form.keterangan || null, file_url: fileUrl || null }) });
}
export async function updateCompanyLegality(token: string, id: string, form: CompanyLegalityForm, fileUrl?: string | null) {
  return apiRequest(`/company/legalitas/${encodeURIComponent(id)}`, token, { method: 'PUT', body: JSON.stringify({ nama: form.nama, nomor: form.nomor || null, tanggal_terbit: form.tanggal_terbit || null, tanggal_berakhir: form.tanggal_berakhir || null, instansi_penerbit: form.instansi_penerbit || null, nama_notaris: form.nama_notaris || null, kedudukan_notaris: form.kedudukan_notaris || null, klasifikasi: form.klasifikasi || null, kualifikasi: form.kualifikasi || null, keterangan: form.keterangan || null, ...(fileUrl !== undefined ? { file_url: fileUrl } : {}) }) });
}
export async function deleteCompanyLegality(token: string, id: string, password: string) {
  return apiRequest(`/company/legalitas/${encodeURIComponent(id)}`, token, { method: 'DELETE', headers: { 'tenant-password': password } });
}
