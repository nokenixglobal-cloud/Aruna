import type { FundRequest, FundRequestStatus } from '../types/fund-request.types';

export function unwrapFundRequestList<T>(value: any): T[] {
  let payload = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) return payload as T[];
    payload = payload?.data ?? payload?.items ?? payload?.rows ?? payload?.budgets ?? payload?.requests;
  }
  return [];
}

export function unwrapFundRequest(value: any): any {
  let payload = value;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) break;
    if (payload.data && typeof payload.data === 'object') payload = payload.data; else break;
  }
  return payload?.request ?? payload;
}

export function formatFundRequestCurrency(value?: number | string | null) {
  return `Rp ${(Number(value) || 0).toLocaleString('id-ID')}`;
}

export function parseFundRequestAmount(value: string) {
  return Number(value.replace(/\D/g, '')) || 0;
}

export function formatFundRequestAmount(value: number | string) {
  const amount = typeof value === 'number' ? value : parseFundRequestAmount(value);
  return amount > 0 ? amount.toLocaleString('id-ID') : '';
}

export function formatFundRequestDate(value?: string | null, includeTime = false) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', includeTime ? { dateStyle: 'medium', timeStyle: 'short' } : { day: '2-digit', month: 'short', year: 'numeric' });
}

export const FUND_REQUEST_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft', submitted: 'Diajukan', pending: 'Menunggu', review: 'Dalam Review', approved: 'Disetujui', rejected: 'Ditolak', paid: 'Dibayar', cancelled: 'Dibatalkan',
};

export function normalizeFundRequest(value: any): FundRequest {
  return { ...value, id: String(value?.id ?? ''), amount: Number(value?.amount ?? 0), budget_amount: Number(value?.budget_amount ?? 0), realization_total: Number(value?.realization_total ?? 0), status: String(value?.status ?? 'pending') as FundRequestStatus };
}

export function fundRequestPeriodLabel(month?: number | null, year?: number | null) {
  if (!month || !year) return 'Periode tidak tersedia';
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}
