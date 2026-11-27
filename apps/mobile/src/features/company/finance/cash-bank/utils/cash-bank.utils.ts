export function unwrapCashBankList<T>(response: any): T[] {
  const value = response?.data ?? response;
  return Array.isArray(value) ? value : Array.isArray(value?.rows) ? value.rows : [];
}

export function formatCashBankCurrency(value: number) {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString('id-ID')}`;
}

export function formatCashBankAmountInput(value: string | number) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits ? Number(digits).toLocaleString('id-ID') : '';
}

export function formatCashBankDate(value?: string) {
  if (!value) return '-';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
