import { useCallback, useEffect, useState } from 'react';
import { fetchExpenseRecords, fetchExpenseSummary } from '../services/expense.service';
import type { ExpenseRecord, ExpenseSummary } from '../types/expense.types';

const EMPTY_SUMMARY: ExpenseSummary = { total: 0, categories: [] };

export function useExpenseRecords(token: string | null) {
  const [records, setRecords] = useState<ExpenseRecord[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    if (!token) return;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [nextRecords, nextSummary] = await Promise.all([fetchExpenseRecords(token), fetchExpenseSummary(token)]);
      setRecords(nextRecords);
      setSummary(nextSummary);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat data pengeluaran.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);
  return { records, summary, loading, refreshing, error, reload };
}
