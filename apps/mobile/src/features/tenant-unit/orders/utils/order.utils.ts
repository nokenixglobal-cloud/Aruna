//================================================================
//apps\mobile\src\features\tenant-unit\orders\utils\order.utils.ts
//================================================================
import type { Order, OrderFilters, OrderItem, OrderPeriod, OrderSummary } from '../types/order.types';

const text = (value: unknown, fallback = '') => value == null ? fallback : String(value);
const amount = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;

export function normalizeOrders(payload: any): Order[] {
  let value = payload;
  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(value)) break;
    value = value?.data ?? value?.orders ?? value?.items ?? value?.rows;
  }
  if (!Array.isArray(value)) return [];
  return value.map((row: any): Order => ({
    id: text(row?.id), order_number: text(row?.order_number ?? row?.code, '—'), order_date: row?.order_date ?? null,
    status: text(row?.status, 'draft').toLowerCase(), payment_status: text(row?.payment_status, 'unpaid').toLowerCase(),
    production_status: text(row?.production_status, 'queue').toLowerCase(), total_amount: amount(row?.total_amount ?? row?.total),
    dp_amount: amount(row?.dp_amount ?? row?.dp), customer_name: row?.customer_name ?? null,
    customer_phone: row?.customer_phone ?? null, customer_address: row?.customer_address ?? null,
    pic_name: row?.pic_name ?? null, pic_phone: row?.pic_phone ?? null, pickup_date: row?.pickup_date ?? null,
    pickup_time: row?.pickup_time ?? null, notes: row?.notes ?? null, shipping_method: row?.shipping_method ?? null,
    shipping_courier: row?.shipping_courier ?? null, shipping_tracking_number: row?.shipping_tracking_number ?? null,
    created_at: row?.created_at ?? null,
    items: Array.isArray(row?.items) ? row.items.map((item: any): OrderItem => ({
      id: text(item?.id), name: text(item?.name, 'Produk'), quantity: amount(item?.quantity ?? item?.qty),
      base_price: amount(item?.base_price ?? item?.price), total_price: amount(item?.total_price ?? item?.subtotal),
      product_type: item?.product_type, production_status: item?.production_status, packing_status: item?.packing_status,
    })) : [],
  })).filter((order) => order.id);
}

export function getOrderSummary(orders: Order[]): OrderSummary {
  const cancelled = (o: Order) => ['cancel', 'cancelled', 'canceled', 'void'].includes(o.status);
  const completed = (o: Order) => ['done', 'completed'].includes(o.status) || ['done', 'completed'].includes(o.production_status);
  const draft = (o: Order) => o.status === 'draft';
  const unpaid = (o: Order) => ['unpaid', 'partial', 'waiting', 'pending'].includes(o.payment_status);
  return { total: orders.length, draft: orders.filter(draft).length,
    unpaid: orders.filter((o) => !cancelled(o) && !draft(o) && !completed(o) && unpaid(o)).length,
    processing: orders.filter((o) => !cancelled(o) && !draft(o) && !completed(o) && !unpaid(o) && ['queue', 'pending', 'process', 'processing'].includes(o.production_status)).length,
    completed: orders.filter(completed).length, cancelled: orders.filter(cancelled).length };
}

export function filterOrders(orders: Order[], filters: OrderFilters): Order[] {
  const now = new Date(); const today = dateKey(now); let from = ''; let to = '';
  if (filters.period === 'TODAY') { from = today; to = today; }
  if (filters.period === 'LAST_7_DAYS') { from = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)); to = today; }
  if (filters.period === 'THIS_MONTH') { from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`; to = today; }
  if (filters.period === 'CUSTOM') { from = filters.startDate ?? ''; to = filters.endDate ?? ''; }
  const query = filters.search.trim().toLocaleLowerCase('id-ID');
  return orders.filter((order) => {
    const date = String(order.order_date ?? order.created_at ?? '').slice(0, 10);
    if ((from && (!date || date < from)) || (to && (!date || date > to))) return false;
    if (query && ![order.order_number, order.customer_name, order.customer_phone, order.pic_name].some((part) => String(part ?? '').toLocaleLowerCase('id-ID').includes(query))) return false;
    if (filters.status && order.status !== filters.status) return false;
    if (filters.paymentStatus && order.payment_status !== filters.paymentStatus) return false;
    if (filters.productionStatus && order.production_status !== filters.productionStatus) return false;
    return true;
  });
}

export function statusLabel(value: string) {
  const labels: Record<string, string> = { draft: 'Draft', waiting_payment: 'Menunggu bayar', process: 'Diproses', processing: 'Diproses', done: 'Selesai', completed: 'Selesai', cancel: 'Batal', cancelled: 'Dibatalkan', unpaid: 'Belum bayar', partial: 'Sebagian', paid: 'Lunas', queue: 'Antrian', pending: 'Pending' };
  return labels[value.toLowerCase()] ?? value.replace(/[_-]/g, ' ');
}

export function formatOrderDate(value?: string | null) {
  if (!value) return 'Tanggal belum tersedia';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
export function formatRupiah(value: number) { return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)}`; }
function dateKey(value: Date) { return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`; }
export const ORDER_PERIODS: { label: string; value: OrderPeriod }[] = [
  { label: 'Hari ini', value: 'TODAY' }, { label: '7 hari', value: 'LAST_7_DAYS' }, { label: 'Bln ini', value: 'THIS_MONTH' }, { label: 'Semua', value: 'ALL' },
];
