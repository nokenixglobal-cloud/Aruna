import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchReceivableCashAccounts, fetchReceivables } from '../services/receivable.service';
import type { ReceivableRecord } from '../types/receivable.types';

export function useReceivables() {
  const { token } = useAuth();
  const [records, setRecords] = useState<ReceivableRecord[]>([]);
  const [cashAccounts, setCashAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => {
    if (!token) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const [rows, accounts] = await Promise.all([fetchReceivables(token), fetchReceivableCashAccounts(token).catch(() => [])]);
      setRecords(rows);
      setCashAccounts(accounts);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data piutang gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  const summary = useMemo(() => ({
    outstanding: records.reduce((total, row) => total + (row.status !== 'PAID' ? row.outstanding_amount : 0), 0),
    overdue: records.filter((row) => row.status === 'OVERDUE').reduce((total, row) => total + row.outstanding_amount, 0),
    manualCount: records.filter((row) => row.origin === 'MANUAL' && row.status !== 'PAID').length,
    operationalCount: records.filter((row) => row.origin === 'OPERATIONAL').length,
  }), [records]);
  return { records, cashAccounts, loading, refreshing, error, reload, summary };
}
