//========================================================================================
//apps\mobile\src\features\company\company-profile\dokumen\utils\company-document.utils.ts
//========================================================================================
import type { CompanyDocument, CompanyDocumentCategory } from '../types/company-document.types';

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
