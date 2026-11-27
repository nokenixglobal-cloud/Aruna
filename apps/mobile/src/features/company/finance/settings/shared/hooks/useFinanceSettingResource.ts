//===========================================================================================
//apps\mobile\src\features\company\finance\settings\shared\hooks\useFinanceSettingResource.ts
//===========================================================================================
import { useCallback, useEffect, useState } from 'react';
import type { FinanceSettingOption, FinanceSettingRecord, FinanceSettingValues, FinanceSettingWorkspace } from '../types/finance-setting.types';

type ResourceAdapter = {
  list: (token: string) => Promise<FinanceSettingRecord[]>;
  options?: (token: string, companyId?: string | null) => Promise<FinanceSettingOption[]>;
  save: (token: string, id: string | undefined, values: FinanceSettingValues) => Promise<unknown>;
  toggle: (token: string, id: string, active: boolean, password?: string) => Promise<unknown>;
};

export function useFinanceSettingResource(token: string | null | undefined, companyId: string | null | undefined, adapter: ResourceAdapter): FinanceSettingWorkspace {
  const [items, setItems] = useState<FinanceSettingRecord[]>([]);
  const [options, setOptions] = useState<FinanceSettingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (quiet = false) => {
    if (!token) { setLoading(false); return; }
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try { setItems(await adapter.list(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengaturan gagal dimuat.'); }
    try { setOptions(adapter.options ? await adapter.options(token, companyId) : []); }
    catch { setOptions([]); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token, companyId, adapter]);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (id: string | undefined, values: FinanceSettingValues) => {
    if (!token) return;
    setSaving(true); setError('');
    try { await adapter.save(token, id, values); await reload(true); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Pengaturan gagal disimpan.'; setError(message); throw cause; }
    finally { setSaving(false); }
  }, [token, adapter, reload]);

  const toggle = useCallback(async (id: string, active: boolean, password?: string) => {
    if (!token) return;
    setError('');
    try { await adapter.toggle(token, id, active, password); await reload(true); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Status pengaturan gagal diperbarui.'; setError(message); throw cause; }
  }, [token, adapter, reload]);

  return { items, options, loading, refreshing, saving, error, reload, setError, save, toggle };
}
