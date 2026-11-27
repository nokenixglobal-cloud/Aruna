//======================================================================================
//apps\mobile\src\features\company\company-profile\kepemilikan\hooks\useCompanyOwners.ts
//======================================================================================
import { useCallback, useEffect, useState } from 'react';
import { createCompanyOwner, deleteCompanyOwner, fetchCompanyOwners } from '../services/company-ownership.service';
import type { CompanyOwner, CompanyOwnerForm } from '../types/company-owner.types';

export function useCompanyOwners(token: string | null, companyId: string) {
  const [owners, setOwners] = useState<CompanyOwner[]>([]);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token || !companyId) { setLoading(false); return; } refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setOwners(await fetchCompanyOwners(token, companyId)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data kepemilikan gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [companyId, token]);
  useEffect(() => { void reload(); }, [reload]);
  const create = useCallback(async (form: CompanyOwnerForm) => { if (!token || !companyId) return false; setSaving(true); setError(''); try { await createCompanyOwner(token, companyId, form); await reload(true); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data pemilik gagal disimpan.'); return false; } finally { setSaving(false); } }, [companyId, reload, token]);
  const remove = useCallback(async (ownerId: string) => { if (!token) return false; setSaving(true); setError(''); try { await deleteCompanyOwner(token, ownerId); setOwners((rows) => rows.filter((row) => row.id !== ownerId)); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data pemilik gagal dihapus.'); return false; } finally { setSaving(false); } }, [token]);
  return { owners, loading, refreshing, saving, error, reload, create, remove };
}
