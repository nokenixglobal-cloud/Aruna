//========================================================================
//apps\mobile\src\features\company\finance\budget\hooks\useBudgetRecord.ts
//========================================================================
import { useCallback, useEffect, useState } from 'react';
import type { Budget } from '../types/budget.types';
import { fetchBudgetDetail } from '../services/budget.service';

export function useBudgetRecord(token?: string | null, budgetId?: string | null) {
  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async (quiet = false) => {
    if (!token || !budgetId) { setBudget(null); setLoading(false); return; }
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try { setBudget(await fetchBudgetDetail(token, budgetId)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Detail anggaran gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [budgetId, token]);
  useEffect(() => { void reload(); }, [reload]);
  return { budget, loading, refreshing, error, reload };
}
