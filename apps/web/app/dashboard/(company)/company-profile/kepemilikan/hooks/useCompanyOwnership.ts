//=========================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\hooks\useCompanyOwnership.ts
//=========================================================================================
"use client";

import { useCallback, useEffect, useState } from 'react';
import { createCompanyOwner, deleteCompanyOwner, getCompanyOwners } from '../services/companyOwnership.service';
import { EMPTY_COMPANY_OWNER, type CompanyOwner, type CompanyOwnerForm } from '../types/companyOwnership.types';
import { isCompanyOwnerFormComplete } from '../utils/companyOwnership.utils';

export default function useCompanyOwnership(companyUuid?: string | null) {
  const [data, setData] = useState<CompanyOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [form, setForm] = useState<CompanyOwnerForm>(EMPTY_COMPANY_OWNER);

  const load = useCallback(async () => {
    if (!companyUuid) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setData(await getCompanyOwners(companyUuid));
    } catch (error) {
      console.error('Gagal mengambil data ownership:', error);
      setError(error instanceof Error ? error.message : 'Data kepemilikan belum dapat dimuat.');
    } finally {
      setLoading(false);
    }
  }, [companyUuid]);

  useEffect(() => { void load(); }, [load]);

  const updateField = useCallback(<K extends keyof CompanyOwnerForm>(field: K, value: CompanyOwnerForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  }, []);

  const openCreate = useCallback(() => {
    setForm(EMPTY_COMPANY_OWNER);
    setFormError(null);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (saving) return;
    setFormOpen(false);
    setForm(EMPTY_COMPANY_OWNER);
    setFormError(null);
  }, [saving]);

  const submit = useCallback(async () => {
    if (!companyUuid || !isCompanyOwnerFormComplete(form)) return;
    setSaving(true);
    setFormError(null);
    try {
      await createCompanyOwner(companyUuid, form);
      setFormOpen(false);
      setForm(EMPTY_COMPANY_OWNER);
      await load();
    } catch (error) {
      console.error('Gagal menyimpan ownership:', error);
      const responseMessage = (error as any)?.response?.data?.message;
      setFormError(Array.isArray(responseMessage) ? responseMessage.join(' ') : responseMessage || (error instanceof Error ? error.message : 'Data pemilik belum berhasil disimpan.'));
    } finally {
      setSaving(false);
    }
  }, [companyUuid, form, load]);

  const openDelete = useCallback((id: string) => {
    setDeleteError(null);
    setTargetId(id);
  }, []);
  const closeDelete = useCallback(() => {
    if (!deleteLoading) {
      setTargetId(null);
      setDeleteError(null);
    }
  }, [deleteLoading]);

  const remove = useCallback(async () => {
    if (!targetId) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await deleteCompanyOwner(targetId);
      setTargetId(null);
      await load();
    } catch (error) {
      console.error('Gagal menghapus ownership:', error);
      const responseMessage = (error as any)?.response?.data?.message;
      setDeleteError(Array.isArray(responseMessage) ? responseMessage.join(' ') : responseMessage || (error instanceof Error ? error.message : 'Data pemilik belum berhasil dihapus.'));
    } finally {
      setDeleteLoading(false);
    }
  }, [targetId, load]);

  return { data, loading, saving, form, formOpen, targetId, deleteLoading, error, formError, deleteError, updateField, openCreate, closeForm, submit, openDelete, closeDelete, remove, reload: load };
}
