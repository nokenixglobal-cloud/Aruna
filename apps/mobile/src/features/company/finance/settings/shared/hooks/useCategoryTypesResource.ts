//==========================================================================================
//apps\mobile\src\features\company\finance\settings\shared\hooks\useCategoryTypesResource.ts
//==========================================================================================
import { useCallback, useEffect, useState } from 'react';
import type { CategoryDefaultStatus, CategoryTypeFormValues, CategoryTypeActionTarget, ManagedCategory } from '../types/category-types.types';

type Adapter = {
  list: (token: string) => Promise<ManagedCategory[]>;
  createCategory: (token: string, values: CategoryTypeFormValues) => Promise<unknown>;
  updateCategory: (token: string, id: string, values: CategoryTypeFormValues) => Promise<unknown>;
  createType: (token: string, values: CategoryTypeFormValues & { categoryId: string }) => Promise<unknown>;
  updateType: (token: string, id: string, values: CategoryTypeFormValues & { categoryId: string }) => Promise<unknown>;
  action: (token: string, target: CategoryTypeActionTarget, password: string) => Promise<unknown>;
  getDefaultStatus?: (token: string) => Promise<CategoryDefaultStatus>;
  useDefaults?: (token: string) => Promise<unknown>;
};

export function useCategoryTypesResource(token: string | null | undefined, adapter: Adapter) {
  const [categories, setCategories] = useState<ManagedCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [defaultLoading, setDefaultLoading] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<CategoryDefaultStatus>({ available: false, availableCategories: 0, availableTypes: 0 });
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async (quiet = false) => {
    if (!token) { setLoading(false); return; }
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try { setCategories(await adapter.list(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Kategori gagal dimuat.'); }
    if (adapter.getDefaultStatus) {
      try { setDefaultStatus(await adapter.getDefaultStatus(token)); }
      catch { setDefaultStatus({ available: false, availableCategories: 0, availableTypes: 0 }); }
    }
    setLoading(false);
    setRefreshing(false);
  }, [token, adapter]);

  useEffect(() => { void load(); }, [load]);

  const runSave = useCallback(async (action: (token: string, ...args: any[]) => Promise<unknown>, ...args: any[]) => {
    if (!token) return;
    setSaving(true); setError('');
    try { await action(token, ...args); await load(true); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Perubahan gagal disimpan.'); throw cause; }
    finally { setSaving(false); }
  }, [token, load]);

  const saveCategory = useCallback((id: string | undefined, values: CategoryTypeFormValues) => runSave(id ? adapter.updateCategory : adapter.createCategory, ...(id ? [id, values] : [values])), [runSave, adapter]);
  const saveType = useCallback((id: string | undefined, values: CategoryTypeFormValues & { categoryId: string }) => runSave(id ? adapter.updateType : adapter.createType, ...(id ? [id, values] : [values])), [runSave, adapter]);
  const performAction = useCallback(async (target: CategoryTypeActionTarget, password: string) => runSave(adapter.action, target, password), [runSave, adapter]);

  const useDefaultData = useCallback(async () => {
    if (!token || !adapter.useDefaults) return;
    setDefaultLoading(true); setError('');
    try { await adapter.useDefaults(token); await load(true); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Data default gagal digunakan.'); throw cause; }
    finally { setDefaultLoading(false); }
  }, [token, adapter, load]);

  const toggleCategoryOpen = useCallback((id: string) => setOpenCategoryId((current) => current === id ? null : id), []);
  const defaultAvailable = Boolean(adapter.getDefaultStatus && defaultStatus.available && defaultStatus.availableCategories > 0);

  return { categories, loading, refreshing, saving, error, setError, load, openCategoryId, toggleCategoryOpen, saveCategory, saveType, performAction, defaultLoading, defaultStatus, defaultAvailable, useDefaultData };
}
