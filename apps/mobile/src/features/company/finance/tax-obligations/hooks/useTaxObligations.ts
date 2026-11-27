import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchConfiguredTaxTypes, fetchTaxCashAccounts, fetchTaxObligations } from '../services/tax-obligation.service';
import type { TaxObligationRecord, TaxTypeOption } from '../types/tax-obligation.types';

export function useTaxObligations() {
  const { token } = useAuth();
  const [records, setRecords] = useState<TaxObligationRecord[]>([]);
  const [taxTypes, setTaxTypes] = useState<TaxTypeOption[]>([]);
  const [cashAccounts, setCashAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => {
    if (!token) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const [rows, types, accounts] = await Promise.all([fetchTaxObligations(token), fetchConfiguredTaxTypes(token), fetchTaxCashAccounts(token).catch(() => [])]);
      setRecords(rows); setTaxTypes(types); setCashAccounts(accounts);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data pajak gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  const summary = useMemo(() => ({ outstanding: records.reduce((sum, row) => sum + row.outstanding_amount, 0), overdue: records.filter((row) => row.status === 'OVERDUE').reduce((sum, row) => sum + row.outstanding_amount, 0), openCount: records.filter((row) => row.status !== 'PAID').length, paidCount: records.filter((row) => row.status === 'PAID').length }), [records]);
  return { token, records, taxTypes, cashAccounts, loading, refreshing, error, reload, summary };
}
