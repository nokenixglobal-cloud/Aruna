import { useCallback, useEffect, useState } from 'react';
import { fetchIncomeRecords } from '../services/income.service';
import type { IncomeRecord } from '../types/income.types';

export function useIncomeRecords(token: string | null) {
  const [records, setRecords] = useState<IncomeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => {
    if (!token) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try { setRecords(await fetchIncomeRecords(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memuat pemasukan.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  return { records, loading, refreshing, error, reload };
}
