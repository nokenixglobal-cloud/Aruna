//==========================================================================================
//apps\mobile\src\features\company\company-profile\legalitas\utils\company-legality.utils.ts
//==========================================================================================
import type { CompanyLegality } from '../types/company-legality.types';

export function getLegalityStatus(row: CompanyLegality, now = new Date()): 'aktif' | 'warning' | 'expired' {
  if (!row.tanggal_berakhir) return 'aktif';
  const expiry = new Date(row.tanggal_berakhir);
  if (Number.isNaN(expiry.getTime())) return 'aktif';
  const days = (expiry.getTime() - now.getTime()) / 86_400_000;
  return days < 0 ? 'expired' : days <= 30 ? 'warning' : 'aktif';
}

export function formatLegalityDate(value?: string | null) {
  if (!value) return 'Tidak ditentukan';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
