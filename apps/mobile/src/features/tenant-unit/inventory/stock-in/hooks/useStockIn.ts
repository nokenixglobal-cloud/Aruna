import { useCallback, useEffect, useState } from 'react';
import { getStockInRecords, getStockInWarehouses } from '../services/stock-in.service';
import type { StockInListMeta, StockInMode, StockInRange, StockInReason, StockInRecord, StockInWarehouse } from '../types/stock-in.types';

const EMPTY_META: StockInListMeta = { page: 1, limit: 20, total: 0, totalPages: 0 };

export function useStockIn(token: string | null, mode: StockInMode, contextUuid: string) {
  const [records, setRecords] = useState<StockInRecord[]>([]);
  const [meta, setMeta] = useState(EMPTY_META);
  const [warehouses, setWarehouses] = useState<StockInWarehouse[]>([]);
  const [range, setRange] = useState<StockInRange>('30d');
  const [warehouseId, setWarehouseIdState] = useState('');
  const [reason, setReasonState] = useState<StockInReason | ''>('');
  const [search, setSearchState] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPageState] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingWarehouses, setLoadingWarehouses] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(search.trim()); setPageState(1); }, 320);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async (refresh = false) => {
    if (!token || !contextUuid) { setRecords([]); setMeta(EMPTY_META); setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const result = await getStockInRecords(token, { mode, contextUuid, page, limit: 20, range, warehouseId, reason, search: query });
      setRecords(result.records);
      setMeta(result.meta);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Riwayat Stock In gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, mode, contextUuid, page, range, warehouseId, reason, query]);

  const loadWarehouses = useCallback(async () => {
    if (!token || !contextUuid) return;
    setLoadingWarehouses(true);
    try { setWarehouses(await getStockInWarehouses(token, mode, contextUuid)); }
    catch { setWarehouses([]); }
    finally { setLoadingWarehouses(false); }
  }, [token, mode, contextUuid]);

  useEffect(() => { void loadWarehouses(); }, [loadWarehouses]);

  return {
    records, meta, warehouses, range, warehouseId, reason, search, page,
    loading, refreshing, loadingWarehouses, error,
    load,
    refresh: () => load(true),
    setRange: (value: StockInRange) => { setRange(value); setPageState(1); },
    setWarehouseId: (value: string) => { setWarehouseIdState(value); setPageState(1); },
    setReason: (value: StockInReason | '') => { setReasonState(value); setPageState(1); },
    setSearch: setSearchState,
    setPage: (value: number) => setPageState(Math.max(1, Math.min(value, meta.totalPages || 1))),
    resetFilters: () => { setSearchState(''); setQuery(''); setRange('30d'); setWarehouseIdState(''); setReasonState(''); setPageState(1); },
  };
}
