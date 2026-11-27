//=============================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\services\marketplace-order.service.ts
//=============================================================================================
import { apiRequest } from '@/lib/api';
import type { MarketplaceOrderMode } from '../types/marketplace-order.types';
import { mapMarketplaceOrders } from '../utils/marketplace-order.utils';

export async function getMarketplaceOrders(token: string, mode: MarketplaceOrderMode, contextUuid: string) {
  if (!contextUuid.trim()) throw new Error('Konteks pesanan marketplace tidak ditemukan.');
  const query = new URLSearchParams({ source: 'marketplace' });
  query.set(mode === 'TENANT' ? 'tenant_id' : 'unit_uuid', contextUuid);
  const result = await apiRequest<any>(`/inventory/orders?${query.toString()}`, token);
  return mapMarketplaceOrders(result);
}
