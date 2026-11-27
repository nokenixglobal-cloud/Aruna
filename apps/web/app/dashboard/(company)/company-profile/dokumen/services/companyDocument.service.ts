//============================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\services\companyDocument.service.ts
//============================================================================================
import type { CompanyDocument, CompanyDocumentForm, CompanyDocumentUpload } from '../types/companyDocument.types';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function readData(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message;
    throw new Error(message || 'Permintaan dokumen perusahaan gagal.');
  }
  return payload?.data ?? payload;
}

export async function fetchCompanyDocuments() {
  const data = await readData(await fetch(`${API}/company/documents`, { credentials: 'include', cache: 'no-store' }));
  return (Array.isArray(data) ? data : []) as CompanyDocument[];
}

export async function uploadCompanyDocumentFile(file: File) {
  const body = new FormData();
  body.append('file', file);
  const data = await readData(await fetch(`${API}/company/documents/upload`, { method: 'POST', credentials: 'include', body }));
  return data as CompanyDocumentUpload;
}

export async function createCompanyDocument(form: CompanyDocumentForm, file: CompanyDocumentUpload) {
  return readData(await fetch(`${API}/company/documents`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, ...file }) })) as Promise<CompanyDocument>;
}

export async function updateCompanyDocument(id: string, form: CompanyDocumentForm, file?: CompanyDocumentUpload | null) {
  return readData(await fetch(`${API}/company/documents/${encodeURIComponent(id)}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, ...(file ?? {}) }) })) as Promise<CompanyDocument>;
}

export async function deleteCompanyDocument(id: string) {
  return readData(await fetch(`${API}/company/documents/${encodeURIComponent(id)}`, { method: 'DELETE', credentials: 'include' }));
}
