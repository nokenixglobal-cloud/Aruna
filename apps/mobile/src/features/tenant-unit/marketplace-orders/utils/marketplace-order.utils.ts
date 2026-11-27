//========================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\utils\marketplace-order.utils.ts
//========================================================================================
import type { MarketplaceOrder, MarketplaceOrderFilter, MarketplaceOrderItem, MarketplaceOrderPeriod, MarketplaceOrderStage, MarketplaceOrderSummary } from '../types/marketplace-order.types';

const asText = (value: unknown, fallback = '') => value == null ? fallback : String(value);
const asNumber = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;

export function mapMarketplaceOrders(payload: any): MarketplaceOrder[] {
  let rows = payload;
  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(rows)) break;
    rows = rows?.data ?? rows?.orders ?? rows?.items ?? rows?.rows;
  }
  if (!Array.isArray(rows)) return [];
  return rows.map((row: any): MarketplaceOrder => ({
    id: asText(row?.id), order_number: asText(row?.order_number ?? row?.code, '—'),
    order_date: row?.order_date ?? null, created_at: row?.created_at ?? null,
    status: asText(row?.status, 'unknown').toLowerCase(), payment_status: asText(row?.payment_status, 'unknown').toLowerCase(),
    production_status: asText(row?.production_status, 'unknown').toLowerCase(), shipping_status: row?.shipping_status ?? null,
    total_amount: asNumber(row?.total_amount ?? row?.total), dp_amount: asNumber(row?.dp_amount ?? row?.dp),
    customer_name: row?.customer_name ?? null, customer_phone: row?.customer_phone ?? null,
    customer_email: row?.customer_email ?? null, customer_address: row?.customer_address ?? null,
    shipping_method: row?.shipping_method ?? null, shipping_courier: row?.shipping_courier ?? null,
    shipping_service: row?.shipping_service ?? null, shipping_tracking_number: row?.shipping_tracking_number ?? null,
    pickup_date: row?.pickup_date ?? null, pickup_time: row?.pickup_time ?? null, notes: row?.notes ?? null,
    items: Array.isArray(row?.items) ? row.items.map((item: any): MarketplaceOrderItem => ({
      id: asText(item?.id), name: asText(item?.name, 'Produk'), quantity: asNumber(item?.quantity ?? item?.qty),
      base_price: asNumber(item?.base_price ?? item?.price), total_price: asNumber(item?.total_price ?? item?.subtotal),
    })) : [],
  })).filter((order) => order.id);
}

export function getMarketplaceOrderStage(order: MarketplaceOrder): MarketplaceOrderStage {
  const orderStatus = order.status.toUpperCase(); const paymentStatus = order.payment_status.toUpperCase();
  if ([orderStatus, paymentStatus].some((value) => /CANCEL|REJECT|VOID|FAILED|FAIL/.test(value))) return 'CANCELLED';
  if (/UNPAID|WAITING|AWAITING|PENDING/.test(paymentStatus) || (paymentStatus !== 'PAID' && /WAITING|AWAITING|PENDING/.test(orderStatus))) return 'WAITING_PAYMENT';
  if ([orderStatus, String(order.shipping_status ?? '').toUpperCase()].some((value) => /COMPLETE|DELIVERED|SUCCESS|DONE/.test(value))) return 'COMPLETED';
  if (/PAID/.test(paymentStatus)) return [orderStatus, order.production_status.toUpperCase()].some((value) => /QUEUE|PROCESS|PRODUCTION|PACK|SHIP|PICKUP/.test(value)) ? 'PROCESSING' : 'PAID';
  if ([orderStatus, order.production_status.toUpperCase()].some((value) => /QUEUE|PROCESS|PRODUCTION|PACK|SHIP|PICKUP/.test(value))) return 'PROCESSING';
  return 'OTHER';
}

export function getMarketplaceStageLabel(stage: MarketplaceOrderStage) {
  const labels: Record<MarketplaceOrderStage, string> = { WAITING_PAYMENT: 'Menunggu pembayaran', PAID: 'Sudah dibayar', PROCESSING: 'Sedang diproses', COMPLETED: 'Selesai', CANCELLED: 'Dibatalkan', OTHER: 'Perlu ditinjau' };
  return labels[stage];
}

export function filterMarketplaceOrdersByPeriod(orders: MarketplaceOrder[], filter: MarketplaceOrderFilter) {
  if (filter.period === 'CUSTOM' && !filter.dateFrom && !filter.dateTo) return [];
  const today = new Date(); const todayKey = dateKey(today); let from = ''; let to = '';
  if (filter.period === 'TODAY') { from = todayKey; to = todayKey; }
  if (filter.period === 'LAST_7_DAYS') { from = dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6)); to = todayKey; }
  if (filter.period === 'THIS_MONTH') { from = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`; to = todayKey; }
  if (filter.period === 'CUSTOM') { from = filter.dateFrom; to = filter.dateTo; }
  return orders.filter((order) => {
    const date = String(order.order_date ?? order.created_at ?? '').slice(0, 10);
    if (!date) return filter.period === 'ALL';
    return !(from && date < from) && !(to && date > to);
  });
}

export function filterMarketplaceOrders(orders: MarketplaceOrder[], filter: MarketplaceOrderFilter) {
  const query = filter.search.trim().toLocaleLowerCase('id-ID');
  return orders.filter((order) => (!query || [order.order_number, order.customer_name, order.customer_phone, order.customer_email].some((value) => String(value ?? '').toLocaleLowerCase('id-ID').includes(query))) && (!filter.stage || getMarketplaceOrderStage(order) === filter.stage));
}

export function getMarketplaceOrderSummary(orders: MarketplaceOrder[]): MarketplaceOrderSummary {
  const stageCount = (stage: MarketplaceOrderStage) => orders.filter((order) => getMarketplaceOrderStage(order) === stage).length;
  return { total: orders.length, waitingPayment: stageCount('WAITING_PAYMENT'), paid: stageCount('PAID'), processing: stageCount('PROCESSING'), completed: stageCount('COMPLETED'), cancelled: stageCount('CANCELLED') };
}

export function formatMarketplaceDate(value?: string | null) {
  if (!value) return 'Tanggal belum tersedia';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
}

export function formatCurrency(value: number) { return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value)}`; }
function dateKey(value: Date) { return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`; }
export const MARKETPLACE_ORDER_PERIODS: { label: string; value: MarketplaceOrderPeriod }[] = [
  { value: 'TODAY', label: 'Hari ini' }, { value: 'LAST_7_DAYS', label: '7 hari' }, { value: 'THIS_MONTH', label: 'Bulan ini' }, { value: 'ALL', label: 'Semua' }, { value: 'CUSTOM', label: 'Rentang tanggal' },
];
export const MARKETPLACE_ORDER_STAGES: { value: MarketplaceOrderStage; label: string }[] = [
  { value: 'WAITING_PAYMENT', label: 'Menunggu pembayaran' }, { value: 'PAID', label: 'Sudah dibayar' }, { value: 'PROCESSING', label: 'Sedang diproses' },
  { value: 'COMPLETED', label: 'Selesai' }, { value: 'CANCELLED', label: 'Dibatalkan' }, { value: 'OTHER', label: 'Perlu ditinjau' },
];
