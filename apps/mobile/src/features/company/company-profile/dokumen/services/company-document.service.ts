//=============================================================================================
//apps\mobile\src\features\company\company-profile\dokumen\services\company-document.service.ts
//=============================================================================================
import { File as ExpoFile } from 'expo-file-system';
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import type { CompanyDocument, CompanyDocumentForm, CompanyDocumentUpload } from '../types/company-document.types';

function unwrapRows(value: any): CompanyDocument[] {
  const rows = value?.data?.data ?? value?.data ?? value;
  return Array.isArray(rows) ? rows : [];
}

export async function fetchCompanyDocuments(token: string) {
  const response = await apiRequest<any>('/company/documents', token, { cache: 'no-store' });
  return unwrapRows(response);
}

export async function uploadCompanyDocumentFile(token: string, asset: AppUploadAsset): Promise<CompanyDocumentUpload> {
  const localFile = new ExpoFile(asset.uri);
  const body = new FormData();
  body.append('file', {
    name: asset.name,
    type: asset.mimeType || localFile.type || mimeTypeFromName(asset.name),
    bytes: () => localFile.bytes(),
  } as any);
  const response = await apiRequest<any>('/company/documents/upload', token, { method: 'POST', body });
  return (response?.data ?? response) as CompanyDocumentUpload;
}

export async function createCompanyDocument(token: string, form: CompanyDocumentForm, file: CompanyDocumentUpload) {
  return apiRequest<CompanyDocument>('/company/documents', token, { method: 'POST', body: JSON.stringify({ ...form, ...file }) });
}

export async function updateCompanyDocument(token: string, id: string, form: CompanyDocumentForm, file?: CompanyDocumentUpload | null) {
  return apiRequest<CompanyDocument>(`/company/documents/${encodeURIComponent(id)}`, token, { method: 'PUT', body: JSON.stringify({ ...form, ...(file ?? {}) }) });
}

export async function deleteCompanyDocument(token: string, id: string) {
  return apiRequest(`/company/documents/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
}

export function resolveCompanyDocumentUrl(value?: string | null) {
  const fileUrl = value?.trim();
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl)) {
    try {
      const parsed = new URL(fileUrl);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch { return fileUrl; }
    return fileUrl;
  }
  return `${API_ORIGIN}/${fileUrl.replace(/^\/+/, '')}`;
}

function mimeTypeFromName(name: string) {
  const extension = name.split('.').pop()?.toLowerCase();
  const types: Record<string, string> = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
  return types[extension ?? ''] ?? 'application/octet-stream';
}
