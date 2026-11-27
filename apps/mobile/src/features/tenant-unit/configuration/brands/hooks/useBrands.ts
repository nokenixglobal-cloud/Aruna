//============================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\hooks\useBrands.ts
//============================================================================

import { useCallback, useEffect, useState } from 'react';
import type { BrandDraft, BrandRecord, BrandScope } from '../types/brand.types';
import { applyDefaultBrands, createCustomBrand, deleteBrand, getBrands, updateBrand } from '../services/brand.service';

export function useBrands(token: string | null | undefined, scope: BrandScope) {
  const [records, setRecords] = useState<BrandRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setRecords(await getBrands(token, scope)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Daftar merek gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [scope.contextUuid, scope.mode, token]);

  useEffect(() => { void reload(); }, [reload]);

  const save = async (draft: BrandDraft, record?: BrandRecord | null) => {
    if (!token) return;
    if (!draft.name.trim()) throw new Error('Nama merek wajib diisi.');
    setSaving(true);
    try {
      if (record) await updateBrand(token, scope, record.id, draft, record.masterBrandId);
      else await createCustomBrand(token, scope, draft);
      await reload(true);
    } finally { setSaving(false); }
  };

  const remove = async (record: BrandRecord) => {
    if (!token) return;
    setBusyAction(true);
    try { await deleteBrand(token, scope, record.id); await reload(true); }
    finally { setBusyAction(false); }
  };

  const useDefault = async () => {
    if (!token) return;
    setBusyAction(true);
    try { setRecords(await applyDefaultBrands(token, scope)); await reload(true); }
    finally { setBusyAction(false); }
  };

  return { records, loading, refreshing, saving, busyAction, error, setError, reload, save, remove, useDefault };
}
