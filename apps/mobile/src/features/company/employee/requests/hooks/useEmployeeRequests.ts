//===============================================================================
//apps\mobile\src\features\company\employee\requests\hooks\useEmployeeRequests.ts
//===============================================================================
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { fetchMyEmployeeRequests, submitEmployeeRequest } from '../services/employee-request.service';
import type { CreateEmployeeRequestPayload, EmployeeRequest } from '../types/employee-request.types';

export function useEmployeeRequests() {
  const { token } = useAuth();
  const [items, setItems] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async (asRefresh = false) => {
    if (!token) return;
    asRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try { setItems(await fetchMyEmployeeRequests(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengajuan belum dapat dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  const create = useCallback(async (payload: CreateEmployeeRequestPayload) => {
    if (!token) throw new Error('Sesi login tidak tersedia.');
    setSaving(true);
    try { await submitEmployeeRequest(token, payload); await reload(); }
    finally { setSaving(false); }
  }, [reload, token]);

  return { items, loading, refreshing, saving, error, reload, create };
}
