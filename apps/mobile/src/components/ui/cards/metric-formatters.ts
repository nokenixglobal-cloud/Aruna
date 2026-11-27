//========================================================
//apps\mobile\src\components\ui\cards\metric-formatters.ts
//========================================================
export function formatDashboardNumber(value: number | string) {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function formatDashboardCurrency(value: number | string) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function formatCompactDashboardNumber(value: number | string) {
  const amount = Number(value) || 0;
  const formatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
  if (Math.abs(amount) >= 1_000_000_000) return `${formatter.format(amount / 1_000_000_000)} M`;
  if (Math.abs(amount) >= 100_000_000) return `${formatter.format(amount / 1_000_000)} Jt`;
  return formatDashboardNumber(amount);
}
