import { useCallback, useEffect, useState } from 'react';
import { fetchCashBankAccounts } from '../services/cash-bank.service';
import type { CashBankAccount } from '../types/cash-bank.types';

export function useCashBankAccounts(token: string | null) {
  const [accounts, setAccounts] = useState<CashBankAccount[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) { setLoading(false); return; } refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setAccounts(await fetchCashBankAccounts(token)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal memuat akun kas dan bank.'); } finally { setLoading(false); setRefreshing(false); } }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  return { accounts, loading, refreshing, error, reload };
}
