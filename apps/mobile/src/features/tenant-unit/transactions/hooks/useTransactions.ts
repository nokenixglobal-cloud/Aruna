//==========================================================================
//apps\mobile\src\features\tenant-unit\transactions\hooks\useTransactions.ts
//==========================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getTransaction, getTransactions } from '../services/transactions.service';
import type { Transaction, TransactionFilter, TransactionsMode } from '../types/transaction.types';
import { filterTransactions, summarizeTransactions } from '../utils/transaction.utils';

export function useTransactions(token: string | null, contextUuid: string, mode: TransactionsMode) {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const [filter, setFilter] = useState<TransactionFilter>({ search: '', status: 'all', paymentMethod: 'all' });
  const reload = useCallback(async (pull = false) => {
    if (!token || !contextUuid) { setAllTransactions([]); setLoading(false); return; }
    pull ? setRefreshing(true) : setLoading(true); setError('');
    try { setAllTransactions(await getTransactions(token, contextUuid, mode)); }
    catch (cause) { setAllTransactions([]); setError(cause instanceof Error ? cause.message : 'Gagal memuat transaksi.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [contextUuid, mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const transactions = useMemo(() => filterTransactions(allTransactions, filter), [allTransactions, filter]);
  const summary = useMemo(() => summarizeTransactions(transactions), [transactions]);
  return { allTransactions, transactions, summary, filter, setFilter, loading, refreshing, error, reload: () => reload(true) };
}

export function useTransactionDetail(token: string | null, contextUuid: string, mode: TransactionsMode, transactionId?: string) {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async () => {
    if (!token || !contextUuid || !transactionId) { setTransaction(null); setLoading(false); return; }
    setTransaction(null); setLoading(true); setError('');
    try { setTransaction(await getTransaction(token, contextUuid, mode, transactionId)); }
    catch (cause) { setTransaction(null); setError(cause instanceof Error ? cause.message : 'Gagal memuat detail transaksi.'); }
    finally { setLoading(false); }
  }, [contextUuid, mode, token, transactionId]);
  useEffect(() => { void reload(); }, [reload]);
  return { transaction, loading, error, reload };
}
