export function unwrapReceivables(response: any): any[] {
  const data = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(data) ? data : [];
}

export function formatReceivableCurrency(value: number) {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`;
}

export function formatReceivableAmountInput(value: string | number) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits ? Number(digits).toLocaleString('id-ID') : '';
}

export function formatReceivableDate(value?: string | null) {
  if (!value) return 'Belum diatur';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? 'Belum diatur' : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export function receivableStatusLabel(status: string) {
  if (status === 'PAID') return 'Lunas';
  if (status === 'OVERDUE') return 'Jatuh tempo';
  return 'Belum lunas';
}
