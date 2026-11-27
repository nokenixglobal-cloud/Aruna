import type { StockInRange, StockInReason } from '../types/stock-in.types';

export function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getStockInDateRange(range: StockInRange) {
  const to = new Date();
  const from = new Date(to);
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  from.setDate(from.getDate() - (days - 1));
  return { dateFrom: localDateKey(from), dateTo: localDateKey(to) };
}

export function formatStockInNumber(value: number, maximumFractionDigits = 3) {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits }).format(Number(value) || 0);
}

export function formatStockInCurrency(value: number) {
  return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value) || 0)}`;
}

export function formatStockInDate(value?: string | null, includeTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', includeTime
    ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function stockInReasonLabel(value?: string | null) {
  switch (String(value ?? '').toUpperCase()) {
    case 'PURCHASE': return 'Pembelian';
    case 'RETURN': return 'Retur';
    case 'ADJUSTMENT': return 'Penyesuaian';
    default: return value || 'Stock In';
  }
}

export const STOCK_IN_REASON_OPTIONS: Array<{ value: StockInReason; label: string }> = [
  { value: 'PURCHASE', label: 'Pembelian' },
  { value: 'RETURN', label: 'Retur' },
  { value: 'ADJUSTMENT', label: 'Penyesuaian' },
];
