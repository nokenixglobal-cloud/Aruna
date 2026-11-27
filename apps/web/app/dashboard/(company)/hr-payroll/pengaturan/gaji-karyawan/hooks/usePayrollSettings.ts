//================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\hooks\usePayrollSettings.ts
//================================================================================================
'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PayrollSettings, PayrollSettingsResponse } from '../types/payrollSettings';
import { fetchPayrollSettings, saveCompanyPayrollSettings } from '../services/payrollSettingsService';

export function usePayrollSettings() {
  const [data, setData] = useState<PayrollSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setData(await fetchPayrollSettings()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengaturan payroll gagal dimuat.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (settings: PayrollSettings) => {
    setSaving(true);
    try {
      await saveCompanyPayrollSettings(settings);
      await reload();
    } finally { setSaving(false); }
  }, [reload]);

  return { data, loading, saving, error, reload, save };
}
