// ============================================================
// apps/web/app/admin/master/identitas-system/hooks/useSystemIdentity.ts
// ============================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  companyToForm,
  EMPTY_SYSTEM_IDENTITY_FORM,
  formToPayload,
} from "../types/system-identity.types";

import type {
  SystemCompany,
  SystemIdentityField,
  SystemIdentityFormData,
} from "../types/system-identity.types";

import {
  getSystemIdentity,
  updateSystemIdentity,
} from "../services/system-identity.service";

export default function useSystemIdentity() {
  const [data, setData] =
    useState<SystemCompany | null>(null);

  const [form, setForm] =
    useState<SystemIdentityFormData>({
      ...EMPTY_SYSTEM_IDENTITY_FORM,
    });

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  // ==========================================================
  // LOAD
  // ==========================================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result =
        await getSystemIdentity();

      setData(result);
      setForm(companyToForm(result));
    } catch (err: any) {
      console.error(
        "Load system identity error:",
        err,
      );

      setError(
        err?.message ||
          "Gagal memuat identitas system.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==========================================================
  // UPDATE FIELD
  // ==========================================================

  const updateField = useCallback(
    <K extends SystemIdentityField>(
      field: K,
      value: SystemIdentityFormData[K],
    ) => {
      setForm((current) => ({
        ...current,
        [field]: value,
      }));
    },
    [],
  );

  // ==========================================================
  // OPEN EDITOR
  // ==========================================================

  const openEditor = useCallback(() => {
    setError(null);
    setSuccess(null);

    setForm(companyToForm(data));
    setDrawerOpen(true);
  }, [data]);

  // ==========================================================
  // CLOSE EDITOR
  // ==========================================================

  const closeEditor = useCallback(() => {
    if (saving) return;

    setDrawerOpen(false);
    setForm(companyToForm(data));
  }, [data, saving]);

  // ==========================================================
  // SAVE
  // ==========================================================

  const handleSave = useCallback(
    async (
      event: React.FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault();

      const code = form.code.trim();
      const name = form.name.trim();

      if (!code) {
        setError(
          "Code system wajib diisi.",
        );
        return;
      }

      if (!name) {
        setError(
          "Nama system wajib diisi.",
        );
        return;
      }

      try {
        setSaving(true);
        setError(null);
        setSuccess(null);

        const savedData =
          await updateSystemIdentity(
            formToPayload(form),
          );

        if (savedData) {
          setData(savedData);
          setForm(
            companyToForm(savedData),
          );
        }

        setDrawerOpen(false);

        setSuccess(
          "Identitas system berhasil disimpan.",
        );

        // Refresh dari server agar display
        // benar-benar mengikuti data backend.
        await loadData();
      } catch (err: any) {
        console.error(
          "Save system identity error:",
          err,
        );

        setError(
          err?.message ||
            "Gagal menyimpan identitas system.",
        );
      } finally {
        setSaving(false);
      }
    },
    [form, loadData],
  );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    data,
    form,

    loading,
    saving,

    drawerOpen,

    error,
    success,

    setError,
    setSuccess,

    updateField,
    openEditor,
    closeEditor,
    handleSave,
    loadData,
  };
}