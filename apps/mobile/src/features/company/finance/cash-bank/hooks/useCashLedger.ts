import { useCallback, useEffect, useState } from 'react';
import { fetchCashAccountBalance, fetchCashLedger } from '../services/cash-bank.service';
import type { CashLedgerEntry } from '../types/cash-bank.types';

export function useCashLedger(token: string | null, accountId: string, startDate?: string, endDate?: string) {
  const [entries, setEntries] = useState<CashLedgerEntry[]>([]); const [balance, setBalance] = useState(0); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token || !accountId) { setLoading(false); return; } refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const [rows, nextBalance] = await Promise.all([fetchCashLedger(token, accountId, startDate, endDate), fetchCashAccountBalance(token, accountId)]); setEntries(rows); setBalance(nextBalance); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memuat mutasi akun.'); } finally { setLoading(false); setRefreshing(false); } }, [token, accountId, startDate, endDate]);
  useEffect(() => { void reload(); }, [reload]);
  return { entries, balance, loading, refreshing, error, reload };
}
