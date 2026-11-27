"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getEquityTransactions } from '../services/equity-transactions.service';
import type { EquityItem } from '../types/equity.types';
import { calculateCooperativeEquityTotals } from '../utils/cooperative-equity.utils';

export default function useCooperativeEquity() {
  const [transactions, setTransactions] = useState<EquityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTransactions(await getEquityTransactions());
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Data ekuitas anggota belum dapat dimuat.';
      setError(message);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const totals = useMemo(() => calculateCooperativeEquityTotals(transactions), [transactions]);

  return { transactions, loading, error, totals, load };
}
