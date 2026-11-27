//=====================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\hooks\useCompanyDocuments.ts
//=====================================================================================
'use client';

import { useCallback, useEffect, useState } from 'react';
import { createCompanyDocument, deleteCompanyDocument, fetchCompanyDocuments, updateCompanyDocument, uploadCompanyDocumentFile } from '../services/companyDocument.service';
import type { CompanyDocument, CompanyDocumentForm } from '../types/companyDocument.types';

export default function useCompanyDocuments() {
  const [rows, setRows] = useState<CompanyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setRows(await fetchCompanyDocuments()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen perusahaan gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (form: CompanyDocumentForm, file: File | null, current?: CompanyDocument | null) => {
    setSaving(true); setError('');
    try {
      const upload = file ? await uploadCompanyDocumentFile(file) : null;
      if (current) await updateCompanyDocument(current.id, form, upload);
      else if (upload) await createCompanyDocument(form, upload);
      else throw new Error('Lampirkan file dokumen terlebih dahulu.');
      await reload(true);
      return true;
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen gagal disimpan.'); return false; }
    finally { setSaving(false); }
  }, [reload]);

  const remove = useCallback(async (id: string) => {
    setSaving(true); setError('');
    try { await deleteCompanyDocument(id); setRows((current) => current.filter((row) => row.id !== id)); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Dokumen gagal dihapus.'); return false; }
    finally { setSaving(false); }
  }, []);

  return { rows, loading, refreshing, saving, error, reload, save, remove };
}
