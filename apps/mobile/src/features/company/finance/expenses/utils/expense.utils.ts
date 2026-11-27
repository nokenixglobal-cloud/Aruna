export function unwrapExpenseList<T>(value: any): T[] {
  let payload = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) return payload as T[];
    payload = payload?.data ?? payload?.items ?? payload?.rows ?? payload?.expenses ?? payload?.requests ?? payload?.budgets;
  }
  return [];
}

export function formatExpenseCurrency(value?: number | string | null) {
  return `Rp ${Math.max(0, Number(value) || 0).toLocaleString('id-ID')}`;
}

export function parseExpenseAmount(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatExpenseAmountInput(value: string | number) {
  const amount = typeof value === 'number' ? value : parseExpenseAmount(value);
  return amount > 0 ? amount.toLocaleString('id-ID') : '';
}

export function formatExpenseDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function expenseRequestLabel(request: { receiver_name?: string | null; description?: string | null; amount?: number | string | null; invoice_number?: string | null }) {
  return [request.receiver_name || request.description || 'Permintaan dana', request.invoice_number, formatExpenseCurrency(Number(request.amount) || 0)].filter(Boolean).join(' · ');
}
