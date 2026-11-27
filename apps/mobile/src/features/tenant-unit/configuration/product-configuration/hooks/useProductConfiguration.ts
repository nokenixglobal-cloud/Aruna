import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import type { ProductCategoryRecord, ProductConfigurationDraft, ProductConfigurationScope, ProductTypeRecord } from '../types/product-configuration.types';
import { applyDefaultProductConfiguration, deleteProductConfiguration, loadProductConfiguration, saveProductCategory, saveProductType, toggleProductConfiguration } from '../services/product-configuration.service';

export function useProductConfiguration(token: string | null | undefined, scope: ProductConfigurationScope) {
  const [categories, setCategories] = useState<ProductCategoryRecord[]>([]);
  const [types, setTypes] = useState<ProductTypeRecord[]>([]);
  const [masterCategories, setMasterCategories] = useState<any[]>([]);
  const [masterTypes, setMasterTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState(''); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try {
      const [data, masterCategoryResult, masterTypeResult] = await Promise.all([
        loadProductConfiguration(token, scope),
        fetchMaster(token, '/master/product-categories'),
        fetchMaster(token, '/master/product-types'),
      ]);
      setCategories(data.categories); setTypes(data.types); setMasterCategories(masterCategoryResult); setMasterTypes(masterTypeResult);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Konfigurasi produk gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [scope.companyId, scope.contextUuid, scope.mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const perform = async (operation: () => Promise<unknown>) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setSaving(true); try { await operation(); await reload(true); } finally { setSaving(false); } };
  const saveCategory = (draft: ProductConfigurationDraft, existing?: ProductCategoryRecord | null) => perform(() => saveProductCategory(token!, scope, draft, existing));
  const saveType = (category: ProductCategoryRecord, draft: ProductConfigurationDraft, existing?: ProductTypeRecord | null) => perform(() => saveProductType(token!, scope, category, draft, existing));
  const useDefault = () => perform(() => applyDefaultProductConfiguration(token!, scope));
  const remove = async (kind: 'category' | 'type', record: ProductCategoryRecord | ProductTypeRecord) => { if (!token) return; setBusyId(record.id); try { await deleteProductConfiguration(token, kind, record.id); await reload(true); } finally { setBusyId(''); } };
  const toggle = async (kind: 'category' | 'type', record: ProductCategoryRecord | ProductTypeRecord) => { if (!token) return; setBusyId(record.id); try { await toggleProductConfiguration(token, kind, record.id); await reload(true); } finally { setBusyId(''); } };
  return { categories, types, masterCategories, masterTypes, loading, refreshing, saving, busyId, error, reload, saveCategory, saveType, useDefault, remove, toggle };
}

async function fetchMaster(token: string, path: string) {
  const response = await apiRequest<any>(path, token);
  const data = response?.data ?? response?.items ?? response;
  return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
}
