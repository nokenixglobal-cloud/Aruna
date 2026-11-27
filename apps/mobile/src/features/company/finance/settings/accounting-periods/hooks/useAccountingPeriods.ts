import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AccountingPeriod } from '../types/accounting-period.types';
import { closeAccountingPeriod, fetchAccountingPeriods, generateAccountingPeriod } from '../services/accounting-period.service';
import { sortAccountingPeriods } from '../utils/accounting-period.utils';

export function useAccountingPeriods(token?: string | null) {
  const [periods, setPeriods] = useState<AccountingPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');
  const activePeriod = useMemo(() => periods.find((period) => period.status === 'open') ?? null, [periods]);
  const sortedPeriods = useMemo(() => sortAccountingPeriods(periods), [periods]);

  const reload = useCallback(async (quiet = false) => {
    if (!token) { setLoading(false); return; }
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try { setPeriods(await fetchAccountingPeriods(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Periode akuntansi gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  const generate = useCallback(async () => {
    if (!token) throw new Error('Sesi pengguna tidak tersedia.');
    setBusyAction('generate'); setError('');
    try { await generateAccountingPeriod(token); await reload(true); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Tahun anggaran baru gagal dibuat.'; setError(message); throw cause; }
    finally { setBusyAction(''); }
  }, [reload, token]);

  const close = useCallback(async (periodId: string) => {
    if (!token) throw new Error('Sesi pengguna tidak tersedia.');
    setBusyAction(periodId); setError('');
    try { await closeAccountingPeriod(token, periodId); await reload(true); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Periode gagal ditutup.'; setError(message); throw cause; }
    finally { setBusyAction(''); }
  }, [reload, token]);

  return { periods: sortedPeriods, activePeriod, loading, refreshing, busyAction, error, setError, reload, generate, close };
}
