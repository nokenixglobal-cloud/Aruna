//==========================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\hooks\useWorkSchedules.ts
//==========================================================================================
'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchWorkSchedules, inheritCompanyWorkSchedule, saveCompanyWorkSchedule, saveUnitWorkSchedule } from '../services/workScheduleService';
import type { WorkSchedule, WorkScheduleResponse } from '../types/workSchedule';

export function useWorkSchedules() {
  const [data, setData] = useState<WorkScheduleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setData(await fetchWorkSchedules()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengaturan jam kerja gagal dimuat.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (scope: 'company' | string, schedule?: WorkSchedule, inherit = false) => {
    setSaving(true);
    setError(null);
    try {
      if (scope === 'company' && schedule) await saveCompanyWorkSchedule(schedule);
      else if (scope !== 'company' && inherit) await inheritCompanyWorkSchedule(scope);
      else if (scope !== 'company' && schedule) await saveUnitWorkSchedule(scope, schedule);
      await reload();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Jadwal kerja gagal disimpan.';
      setError(message);
      throw cause;
    } finally { setSaving(false); }
  }, [reload]);

  return { data, loading, saving, error, reload, save };
}
