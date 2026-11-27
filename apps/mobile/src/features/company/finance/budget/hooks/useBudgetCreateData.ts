//============================================================================
//apps\mobile\src\features\company\finance\budget\hooks\useBudgetCreateData.ts
//============================================================================
import { useCallback, useEffect, useState } from 'react';
import type { AccountingPeriod, Budget, ExpenseCategory } from '../types/budget.types';
import { fetchBudgetPeriods, fetchBudgets, fetchExpenseCategories } from '../services/budget.service';

export function useBudgetCreateData(token?: string | null) {
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const [nextPeriods, nextBudgets, nextCategories] = await Promise.all([fetchBudgetPeriods(token), fetchBudgets(token), fetchExpenseCategories(token)]);
      setPeriods(nextPeriods); setBudgets(nextBudgets); setCategories(nextCategories);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data anggaran gagal dimuat.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  return { periods, budgets, categories, loading, error, reload };
}
