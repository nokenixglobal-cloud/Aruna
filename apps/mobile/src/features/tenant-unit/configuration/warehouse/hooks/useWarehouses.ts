import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import type { WarehouseDraft, WarehouseRecord, WarehouseScope, WarehouseUnitOption } from '../types/warehouse.types';
import { deleteWarehouse, getWarehouseUnits, getWarehouses, saveWarehouse } from '../services/warehouse.service';
export function useWarehouses(scope: WarehouseScope) {
  const { token } = useAuth(); const [records, setRecords] = useState<WarehouseRecord[]>([]); const [units, setUnits] = useState<WarehouseUnitOption[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [busyId, setBusyId] = useState(''); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const [data, options] = await Promise.all([getWarehouses(token, scope), getWarehouseUnits(token, scope)]); setRecords(data); setUnits(options); } catch (e) { setError(e instanceof Error ? e.message : 'Data gudang gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [scope.contextUuid, scope.mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const save = async (draft: WarehouseDraft, existing?: WarehouseRecord | null) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setSaving(true); try { await saveWarehouse(token, scope, draft, existing); await reload(true); } finally { setSaving(false); } };
  const remove = async (record: WarehouseRecord) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setBusyId(record.id); try { await deleteWarehouse(token, record.id); await reload(true); } finally { setBusyId(''); } };
  return { records, units, loading, refreshing, saving, busyId, error, reload, save, remove };
}
