import { useCallback, useEffect, useState } from 'react';
import type { CustomerTypeDraft, CustomerTypeRecord, CustomerTypeScope } from '../types/customer-type.types';
import { deleteCustomerType, getCustomerTypes, saveCustomerType } from '../services/customer-type.service';

export function useCustomerTypes(token: string | null | undefined, scope: CustomerTypeScope) {
  const [records, setRecords] = useState<CustomerTypeRecord[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [deleting, setDeleting] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setRecords(await getCustomerTypes(token, scope)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Customer Type gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [scope.companyId, scope.contextUuid, scope.mode, token]);
  useEffect(() => { void reload(); }, [reload]);
  const save = async (draft: CustomerTypeDraft, existing?: CustomerTypeRecord | null) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setSaving(true); setError(''); try { await saveCustomerType(token, scope, draft, existing); await reload(true); } finally { setSaving(false); } };
  const remove = async (record: CustomerTypeRecord) => { if (!token) throw new Error('Sesi masuk tidak ditemukan.'); setDeleting(true); setError(''); try { await deleteCustomerType(token, scope, record); await reload(true); } finally { setDeleting(false); } };
  return { records, loading, refreshing, saving, deleting, error, reload, save, remove, clearError: () => setError('') };
}
