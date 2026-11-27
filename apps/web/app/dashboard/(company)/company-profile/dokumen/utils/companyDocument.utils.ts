//=======================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\utils\companyDocument.utils.ts
//=======================================================================================
import type { CompanyDocument, CompanyDocumentCategory } from '../types/companyDocument.types';
import { COMPANY_DOCUMENT_AREAS } from '../types/companyDocument.types';

export function getCompanyDocumentArea(category: CompanyDocumentCategory) {
  return COMPANY_DOCUMENT_AREAS.find((area) => area.id === category)!;
}

export function formatCompanyDocumentDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date);
}

export function formatCompanyDocumentSize(value?: number | string | null) {
  const size = Number(value || 0);
  if (!size) return 'Ukuran tidak diketahui';
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function filterCompanyDocuments(rows: CompanyDocument[], category: CompanyDocumentCategory, query: string) {
  const needle = query.trim().toLocaleLowerCase('id-ID');
  return rows.filter((row) => row.category === category && (!needle || [row.title, row.description, row.original_filename].some((value) => value?.toLocaleLowerCase('id-ID').includes(needle))));
}

export function resolveCompanyDocumentUrl(value?: string | null) {
  const fileUrl = value?.trim();
  if (!fileUrl) return '';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  const origin = apiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');
  if (/^https?:\/\//i.test(fileUrl)) {
    try {
      const parsed = new URL(fileUrl);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) return `${origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch { return fileUrl; }
    return fileUrl;
  }
  return `${origin}/${fileUrl.replace(/^\/+/, '')}`;
}
