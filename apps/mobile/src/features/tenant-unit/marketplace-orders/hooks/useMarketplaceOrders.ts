//=====================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\hooks\useMarketplaceOrders.ts
//=====================================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getMarketplaceOrders } from '../services/marketplace-order.service';
import type { MarketplaceOrderFilter, MarketplaceOrderMode } from '../types/marketplace-order.types';
import { filterMarketplaceOrders, filterMarketplaceOrdersByPeriod, getMarketplaceOrderSummary } from '../utils/marketplace-order.utils';

export function useMarketplaceOrders(token: string | null, mode: MarketplaceOrderMode, contextUuid: string) {
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof getMarketplaceOrders>>>([]);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const [filter, setFilter] = useState<MarketplaceOrderFilter>({ search: '', stage: '', period: 'THIS_MONTH', dateFrom: '', dateTo: '' });
  const reload = useCallback(async (pull = false) => {
    if (!token || !contextUuid) { setOrders([]); setLoading(false); return; }
    pull ? setRefreshing(true) : setLoading(true); setError('');
    try { setOrders(await getMarketplaceOrders(token, mode, contextUuid)); }
    catch (cause) { setOrders([]); setError(cause instanceof Error ? cause.message : 'Pesanan marketplace gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [contextUuid, mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const periodOrders = useMemo(() => filterMarketplaceOrdersByPeriod(orders, filter), [orders, filter]);
  const filtered = useMemo(() => filterMarketplaceOrders(periodOrders, filter), [periodOrders, filter]);
  const summary = useMemo(() => getMarketplaceOrderSummary(periodOrders), [periodOrders]);
  return { orders: filtered, summary, filter, setFilter, loading, refreshing, error, reload: () => reload(true) };
}
