"use client";

import { useCallback, useEffect, useState } from 'react';
import { createEmployeeRequest, fetchMyEmployeeRequests } from '../services/employee-request.service';
import type { CreateEmployeeRequestPayload, EmployeeRequest } from '../types/employee-request';

export function useEmployeeRequests() {
  const [items, setItems] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true); setError(null);
    try { setItems(await fetchMyEmployeeRequests()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengajuan belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const create = useCallback(async (payload: CreateEmployeeRequestPayload) => {
    setSaving(true);
    try { const result = await createEmployeeRequest(payload); await reload(); return result; }
    finally { setSaving(false); }
  }, [reload]);

  return { items, loading, saving, error, reload, create };
}
