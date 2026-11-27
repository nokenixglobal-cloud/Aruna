export function unwrapAssetRows(value: any): any[] {
  const rows = value?.data?.data ?? value?.data ?? value?.items ?? value?.rows ?? value;
  return Array.isArray(rows) ? rows : [];
}

export function formatAssetCurrency(value: unknown) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function formatAssetDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
