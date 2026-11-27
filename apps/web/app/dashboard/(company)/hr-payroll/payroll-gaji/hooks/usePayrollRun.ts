'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchPayrollRun } from '../services/payrollService';
import type { PayrollRun } from '../types/payroll';

export function usePayrollRun(runId: string) {
  const [data, setData] = useState<PayrollRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchPayrollRun(runId);
      setData(response.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Detail payroll gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [runId]);

  useEffect(() => { void reload(); }, [reload]);
  return { data, loading, error, reload };
}
