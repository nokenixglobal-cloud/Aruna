"use client";

import { useCallback, useEffect, useState } from "react";
import { createCompanyLegalitas, deleteCompanyLegalitas, fetchCompanyLegalitas, updateCompanyLegalitas, uploadCompanyLegalitasFile } from "../services/companyLegalitas.service";
import type { CompanyLegalitas, CompanyLegalitasForm } from "../types/companyLegalitas.types";
import { getCompanyLegalitasStatus } from "../utils/companyLegalitas.utils";

export default function useCompanyLegalitas() {
  const [rows, setRows] = useState<CompanyLegalitas[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      const data = await fetchCompanyLegalitas();
      setRows(data.map((row) => ({ ...row, status: getCompanyLegalitasStatus(row) })));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data legalitas gagal dimuat.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const save = useCallback(async (form: CompanyLegalitasForm, file?: File | null, current?: CompanyLegalitas | null) => {
    setSaving(true);
    setError("");
    try {
      const fileUrl = file ? await uploadCompanyLegalitasFile(file) : form.file_url || null;
      if (current) await updateCompanyLegalitas(current.id, form, fileUrl);
      else await createCompanyLegalitas(form, fileUrl);
      await reload(true);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Legalitas gagal disimpan.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [reload]);

  const remove = useCallback(async (id: string, password?: string) => {
    setSaving(true);
    setError("");
    try {
      await deleteCompanyLegalitas(id, password);
      setRows((current) => current.filter((row) => row.id !== id));
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Legalitas gagal dihapus.");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return { rows, loading, refreshing, saving, error, reload, save, remove };
}
