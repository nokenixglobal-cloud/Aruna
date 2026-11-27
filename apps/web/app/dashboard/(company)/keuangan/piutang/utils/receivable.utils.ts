export function formatReceivableCurrency(value: number) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

export function formatReceivableDate(value?: string | null) {
  if (!value) return 'Belum ditentukan';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? 'Belum ditentukan' : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function receivableStatusLabel(status: string) {
  if (status === 'PAID') return 'Lunas';
  if (status === 'OVERDUE') return 'Jatuh tempo';
  return 'Belum lunas';
}
