import { useCallback, useEffect, useState } from 'react';
import { fetchFundRequests } from '../services/fund-request.service';
import type { FundRequest } from '../types/fund-request.types';

export function useFundRequests(token: string | null) {
  const [requests, setRequests] = useState<FundRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => {
    if (!token) return;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try { setRequests(await fetchFundRequests(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memuat permintaan dana.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  return { requests, loading, refreshing, error, reload };
}
