import { useCallback, useEffect, useState } from 'react';
import type { ProductUnitDraft, ProductUnitRecord, ProductUnitScope } from '../types/product-unit.types';
import { applyDefaultProductUnits, getProductUnits, performProductUnitAction, saveProductUnit } from '../services/product-unit.service';

export function useProductUnits(token: string | null | undefined, scope: ProductUnitScope) {
  const [records, setRecords] = useState<ProductUnitRecord[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [applyingDefault, setApplyingDefault] = useState(false); const [busyId, setBusyId] = useState(''); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setRecords(await getProductUnits(token, scope)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Satuan produk gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [scope.contextUuid, scope.mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const save = async (draft: ProductUnitDraft, existing?: ProductUnitRecord | null) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setSaving(true); setError(''); try { await saveProductUnit(token, scope, draft, records, existing); await reload(true); } finally { setSaving(false); } };
  const useDefault = async () => { if (!token) return; setApplyingDefault(true); setError(''); try { const result = await applyDefaultProductUnits(token, scope); setRecords(result); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Satuan default gagal diterapkan.'); throw cause; } finally { setApplyingDefault(false); } };
  const action = async (record: ProductUnitRecord, kind: 'toggle' | 'delete') => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setBusyId(record.id); setError(''); try { await performProductUnitAction(token, scope, record, kind); await reload(true); } finally { setBusyId(''); } };
  return { records, loading, refreshing, saving, applyingDefault, busyId, error, reload, save, useDefault, action };
}
