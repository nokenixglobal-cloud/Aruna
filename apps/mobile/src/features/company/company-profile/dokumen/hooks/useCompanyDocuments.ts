//===========================================================================================
//
//===========================================================================================
import { useCallback, useEffect, useState } from 'react';
import type { AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { createCompanyDocument, deleteCompanyDocument, fetchCompanyDocuments, updateCompanyDocument, uploadCompanyDocumentFile } from '../services/company-document.service';
import type { CompanyDocument, CompanyDocumentForm } from '../types/company-document.types';

export function useCompanyDocuments(token?: string | null) {
  const [rows, setRows] = useState<CompanyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    if (!token) { setLoading(false); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setRows(await fetchCompanyDocuments(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen perusahaan gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (form: CompanyDocumentForm, asset: AppUploadAsset | null, current?: CompanyDocument | null) => {
    if (!token) return false;
    setSaving(true); setError('');
    try {
      const uploaded = asset ? await uploadCompanyDocumentFile(token, asset) : null;
      if (current) await updateCompanyDocument(token, current.id, form, uploaded);
      else if (uploaded) await createCompanyDocument(token, form, uploaded);
      else throw new Error('Lampirkan file dokumen terlebih dahulu.');
      await reload(true);
      return true;
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen gagal disimpan.'); return false; }
    finally { setSaving(false); }
  }, [reload, token]);

  const remove = useCallback(async (id: string) => {
    if (!token) return false;
    setSaving(true); setError('');
    try { await deleteCompanyDocument(token, id); setRows((current) => current.filter((row) => row.id !== id)); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen gagal dihapus.'); return false; }
    finally { setSaving(false); }
  }, [token]);

  return { rows, loading, refreshing, saving, error, reload, save, remove };
}
