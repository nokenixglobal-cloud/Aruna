//========================================================================================
//apps\mobile\src\features\company\company-profile\legalitas\hooks\useCompanyLegalities.ts
//========================================================================================
import { useCallback, useEffect, useState } from 'react';
import { createCompanyLegality, deleteCompanyLegality, fetchCompanyLegalities, fetchCompanyLegalityTypes, updateCompanyLegality, uploadCompanyLegalityFile } from '../services/company-legality.service';
import type { CompanyLegality, CompanyLegalityForm, CompanyLegalityType } from '../types/company-legality.types';
import { getLegalityStatus } from '../utils/company-legality.utils';

export function useCompanyLegalities(token: string | null) {
  const [rows, setRows] = useState<CompanyLegality[]>([]); const [types, setTypes] = useState<CompanyLegalityType[]>([]);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const reload = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { const list = await fetchCompanyLegalities(token); setRows(list.map((row) => ({ ...row, status: getLegalityStatus(row) }))); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Data legalitas gagal dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [token]);
  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => { if (!token) return; void fetchCompanyLegalityTypes(token).then(setTypes).catch(() => setTypes([])); }, [token]);
  const create = useCallback(async (form: CompanyLegalityForm, file?: { uri: string; name: string; mimeType?: string | null } | null) => { if (!token) return false; setSaving(true); setError(''); try { const fileUrl = file ? await uploadCompanyLegalityFile(token, file) : null; await createCompanyLegality(token, form, fileUrl); await reload(true); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Legalitas gagal disimpan.'); return false; } finally { setSaving(false); } }, [reload, token]);
  const update = useCallback(async (id: string, form: CompanyLegalityForm, file?: { uri: string; name: string; mimeType?: string | null } | null) => { if (!token) return false; setSaving(true); setError(''); try { const fileUrl = file ? await uploadCompanyLegalityFile(token, file) : undefined; await updateCompanyLegality(token, id, form, fileUrl); await reload(true); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Legalitas gagal diperbarui.'); return false; } finally { setSaving(false); } }, [reload, token]);
  const remove = useCallback(async (id: string, password: string) => { if (!token) return false; setSaving(true); setError(''); try { await deleteCompanyLegality(token, id, password); setRows((current) => current.filter((row) => row.id !== id)); return true; } catch (cause) { setError(cause instanceof Error ? cause.message : 'Legalitas gagal dihapus.'); return false; } finally { setSaving(false); } }, [token]);
  return { rows, types, loading, refreshing, saving, error, reload, create, update, remove };
}
