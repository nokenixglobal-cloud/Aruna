'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchPayrollPreview } from '../services/payrollService';
import type { PayrollPreview } from '../types/payroll';

export function usePayrollPreview(period: string) {
  const [data, setData] = useState<PayrollPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchPayrollPreview(period);
      setData(response.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Preview payroll gagal dimuat.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { void reload(); }, [reload]);
  return { data, loading, error, reload };
}
