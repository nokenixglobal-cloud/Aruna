//=========================================================================
//apps\mobile\src\features\company\finance\budget\hooks\useBudgetPeriods.ts
//=========================================================================
import { useCallback, useEffect, useState } from 'react';
import type { AccountingPeriod } from '../types/budget.types';
import { fetchBudgetPeriods } from '../services/budget.service';

export function useBudgetPeriods(token?: string | null) {
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError('');
    try { setPeriods(await fetchBudgetPeriods(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Periode anggaran gagal dimuat.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  return { periods, loading, error, reload };
}
