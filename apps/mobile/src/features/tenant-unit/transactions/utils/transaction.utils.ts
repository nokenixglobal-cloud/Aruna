//============================================================================
//apps\mobile\src\features\tenant-unit\transactions\utils\transaction.utils.ts
//============================================================================
import type { Transaction, TransactionFilter, TransactionPaymentMethod, TransactionStatus, TransactionSummary } from '../types/transaction.types';

const num = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;
const stringOrUndefined = (value: unknown) => value == null ? undefined : String(value);

export function mapTransactions(payload: any): Transaction[] {
  let rows = payload;
  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(rows)) break;
    rows = rows?.data ?? rows?.transactions ?? rows?.items ?? rows?.rows;
  }
  if (!Array.isArray(rows)) return [];
  return rows.map((row: any): Transaction => ({
    id: String(row?.id ?? ''), order_number: String(row?.order_number ?? row?.code ?? '—'),
    status: normalizeStatus(row?.status), tenant_id: stringOrUndefined(row?.tenant_id), unit_uuid: stringOrUndefined(row?.unit_uuid),
    customer_id: stringOrUndefined(row?.customer_id), customer_name: stringOrUndefined(row?.customer_name), customer_phone: stringOrUndefined(row?.customer_phone), customer_email: stringOrUndefined(row?.customer_email), customer_address: stringOrUndefined(row?.customer_address),
    subtotal: row?.subtotal == null ? undefined : num(row.subtotal), discount: num(row?.discount), dpp: row?.dpp == null ? undefined : num(row.dpp), tax: num(row?.tax), service: num(row?.service), grand_total: row?.grand_total == null && row?.total_amount == null && row?.total == null ? undefined : num(row?.grand_total ?? row?.total_amount ?? row?.total),
    dp_amount: num(row?.dp_amount), payment_method: normalizePaymentMethod(row?.payment_method), payment_mode: row?.payment_mode === 'dp' ? 'dp' : row?.payment_mode === 'full' ? 'full' : undefined,
    paid_amount: num(row?.paid_amount), remaining_amount: row?.remaining_amount == null ? undefined : num(row?.remaining_amount), change_amount: num(row?.change_amount), payment_reference: stringOrUndefined(row?.payment_reference),
    invoice_number: stringOrUndefined(row?.invoice_number), created_at: stringOrUndefined(row?.created_at), updated_at: stringOrUndefined(row?.updated_at),
    items: Array.isArray(row?.items) ? row.items.map((item: any, index: number) => ({ id: String(item?.id ?? index), name: String(item?.name ?? 'Produk'), quantity: num(item?.quantity ?? item?.qty), unit_id: stringOrUndefined(item?.unit_id), unit_name: stringOrUndefined(item?.unit_name), price: num(item?.price ?? item?.base_price), subtotal: item?.subtotal == null ? undefined : num(item?.subtotal) })) : [],
  })).filter((transaction) => transaction.id);
}

export function normalizeStatus(value: unknown): TransactionStatus {
  const status = String(value ?? '').trim().toLowerCase();
  return (['draft', 'waiting_payment', 'paid', 'completed', 'cancelled'].includes(status) ? status : 'draft') as TransactionStatus;
}
function normalizePaymentMethod(value: unknown): TransactionPaymentMethod | undefined {
  const method = String(value ?? '').toUpperCase();
  return ['CASH', 'BANK_TRANSFER', 'QRIS', 'E-WALLET', 'DEBIT', 'CREDIT', 'GIRO', 'CHEQUE'].includes(method) ? method as TransactionPaymentMethod : undefined;
}

export function transactionGrandTotal(transaction: Transaction) {
  if (transaction.grand_total != null) return num(transaction.grand_total);
  const subtotal = transaction.subtotal ?? transaction.items.reduce((sum, item) => sum + num(item.subtotal ?? item.quantity * item.price), 0);
  return Math.max(subtotal - Math.min(num(transaction.discount), subtotal), 0) + num(transaction.tax) + num(transaction.service);
}
export function transactionPaid(transaction: Transaction) { return num(transaction.paid_amount); }
export function transactionRemaining(transaction: Transaction) { return Math.max(num(transaction.remaining_amount ?? transactionGrandTotal(transaction) - transactionPaid(transaction)), 0); }

export function filterTransactions(transactions: Transaction[], filter: TransactionFilter) {
  const query = filter.search.trim().toLocaleLowerCase('id-ID');
  return transactions.filter((transaction) => {
    const matchesSearch = !query || [transaction.order_number, transaction.invoice_number, transaction.customer_name, transaction.customer_phone, transaction.payment_reference].some((value) => String(value ?? '').toLocaleLowerCase('id-ID').includes(query));
    const date = String(transaction.created_at ?? '').slice(0, 10);
    const matchesDate = (!filter.startDate || (!!date && date >= filter.startDate)) && (!filter.endDate || (!!date && date <= filter.endDate));
    return matchesSearch && matchesDate && (filter.status === 'all' || transaction.status === filter.status) && (filter.paymentMethod === 'all' || transaction.payment_method === filter.paymentMethod);
  });
}

export function summarizeTransactions(transactions: Transaction[]): TransactionSummary {
  return transactions.reduce((summary, transaction) => ({
    totalTransactions: summary.totalTransactions + 1,
    totalAmount: summary.totalAmount + transactionGrandTotal(transaction),
    totalPaid: summary.totalPaid + transactionPaid(transaction),
    totalRemaining: summary.totalRemaining + transactionRemaining(transaction),
    totalCancelled: summary.totalCancelled + Number(['cancelled', 'canceled'].includes(String(transaction.status).toLowerCase())),
  }), { totalTransactions: 0, totalAmount: 0, totalPaid: 0, totalRemaining: 0, totalCancelled: 0 });
}

export function formatRupiah(value: unknown) { return `Rp ${num(value).toLocaleString('id-ID', { maximumFractionDigits: 0 })}`; }
export function formatTransactionDate(value?: string) { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date); }
export function statusLabel(status?: string) { const labels: Record<string, string> = { draft: 'Draft', waiting_payment: 'Menunggu pembayaran', paid: 'Dibayar', completed: 'Selesai', cancelled: 'Dibatalkan' }; return status ? labels[status] ?? status : '—'; }
export function paymentMethodLabel(method?: TransactionPaymentMethod) { const labels: Record<TransactionPaymentMethod, string> = { CASH: 'Tunai', BANK_TRANSFER: 'Transfer bank', QRIS: 'QRIS', 'E-WALLET': 'E-Wallet', DEBIT: 'Debit', CREDIT: 'Kredit', GIRO: 'Giro', CHEQUE: 'Cheque' }; return method ? labels[method] : '—'; }
