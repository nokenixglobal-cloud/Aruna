'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getReceivableCashAccounts, getReceivables } from '../services/receivable.service';
import type { ReceivableRecord } from '../types/receivable.types';

export function useReceivables() {
  const [records, setRecords] = useState<ReceivableRecord[]>([]);
  const [cashAccounts, setCashAccounts] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rows, accounts] = await Promise.all([getReceivables(), getReceivableCashAccounts().catch(() => [])]);
      setRecords(rows);
      setCashAccounts(accounts);
    } catch (cause) {
      setError((cause as any)?.response?.data?.message || (cause instanceof Error ? cause.message : 'Data piutang gagal dimuat.'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  const summary = useMemo(() => ({
    outstanding: records.reduce((total, row) => total + (row.status !== 'PAID' ? row.outstanding_amount : 0), 0),
    overdue: records.filter((row) => row.status === 'OVERDUE').reduce((total, row) => total + row.outstanding_amount, 0),
    manualCount: records.filter((row) => row.origin === 'MANUAL' && row.status !== 'PAID').length,
    operationalCount: records.filter((row) => row.origin === 'OPERATIONAL').length,
  }), [records]);
  return { records, cashAccounts, loading, error, reload, summary };
}
