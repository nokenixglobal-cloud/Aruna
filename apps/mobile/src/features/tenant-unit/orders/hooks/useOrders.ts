//==============================================================
//apps\mobile\src\features\tenant-unit\orders\hooks\useOrders.ts
//==============================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { deleteOrder, getOrders, sendOrderToCashier } from '../services/order.service';
import type { Order, OrderFilters, OrderMode } from '../types/order.types';
import { filterOrders, getOrderSummary } from '../utils/order.utils';

export function useOrders(token: string | null, mode: OrderMode, contextUuid: string) {
  const [orders, setOrders] = useState<Order[]>([]); const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); const [busyId, setBusyId] = useState<string | null>(null); const [error, setError] = useState('');
  const [filters, setFilters] = useState<OrderFilters>({ search: '', status: '', paymentStatus: '', productionStatus: '', period: 'THIS_MONTH', startDate: '', endDate: '' });
  const reload = useCallback(async (asRefresh = false) => {
    if (!token || !contextUuid) { setOrders([]); setLoading(false); return; }
    asRefresh ? setRefreshing(true) : setLoading(true); setError('');
    try { setOrders(await getOrders(token, mode, contextUuid)); }
    catch (cause) { setOrders([]); setError(cause instanceof Error ? cause.message : 'Daftar pesanan gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [contextUuid, mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const filtered = useMemo(() => filterOrders(orders, filters), [orders, filters]);
  const summary = useMemo(() => getOrderSummary(filterOrders(orders, { ...filters, search: '', status: '', paymentStatus: '', productionStatus: '' })), [filters.period, filters.startDate, filters.endDate, orders]);
  const runAction = useCallback(async (id: string, action: 'send' | 'delete') => {
    if (!token) return false;
    setBusyId(id); setError('');
    try { if (action === 'send') await sendOrderToCashier(token, id); else await deleteOrder(token, id); await reload(true); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Aksi pesanan gagal.'); return false; }
    finally { setBusyId(null); }
  }, [reload, token]);
  return { orders, filtered, summary, filters, setFilters, loading, refreshing, busyId, error, reload: () => reload(true), sendToCashier: (id: string) => runAction(id, 'send'), remove: (id: string) => runAction(id, 'delete') };
}
