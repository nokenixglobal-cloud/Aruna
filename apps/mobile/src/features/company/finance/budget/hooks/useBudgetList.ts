//======================================================================
//apps\mobile\src\features\company\finance\budget\hooks\useBudgetList.ts
//======================================================================
import { useCallback, useEffect, useState } from 'react';
import type { Budget } from '../types/budget.types';
import { fetchBudgets } from '../services/budget.service';

export function useBudgetList(token?: string | null) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (quiet = false) => {
    if (!token) { setLoading(false); return; }
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try { setBudgets(await fetchBudgets(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Daftar anggaran gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);
  return { budgets, loading, refreshing, error, reload };
}
