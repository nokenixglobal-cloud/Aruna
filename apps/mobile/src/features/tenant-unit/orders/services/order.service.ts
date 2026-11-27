//=====================================================================
//apps\mobile\src\features\tenant-unit\orders\services\order.service.ts
//=====================================================================
import { apiRequest } from '@/lib/api';
import type { Order, OrderMode } from '../types/order.types';
import { normalizeOrders } from '../utils/order.utils';

function scopedQuery(mode: OrderMode, contextUuid: string) {
  if (!contextUuid.trim()) throw new Error('Konteks pesanan tidak ditemukan.');
  const query = new URLSearchParams({ source: 'dashboard' });
  query.set(mode === 'TENANT' ? 'tenant_id' : 'unit_uuid', contextUuid);
  return query.toString();
}
export async function getOrders(token: string, mode: OrderMode, contextUuid: string): Promise<Order[]> {
  return normalizeOrders(await apiRequest<any>(`/inventory/orders?${scopedQuery(mode, contextUuid)}`, token));
}
export async function sendOrderToCashier(token: string, orderId: string): Promise<void> {
  await apiRequest(`/inventory/orders/${encodeURIComponent(orderId)}/send-to-kasir`, token, { method: 'PATCH' });
}
export async function deleteOrder(token: string, orderId: string): Promise<void> {
  await apiRequest(`/inventory/orders/${encodeURIComponent(orderId)}`, token, { method: 'DELETE' });
}
