//=============================================================
// apps\web\shared\base-features\supplier\hooks\useSuppliers.ts
//=============================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  updateSupplier,
  uploadSupplierDocuments,
} from "../services/supplier.service";

import type {
  Supplier,
  SupplierFormData,
  SuppliersMode,
} from "../types/supplier.types";

interface UseSuppliersProps {
  mode: SuppliersMode;
  enabled?: boolean;
}

export function useSuppliers({
  mode,
  enabled = true,
}: UseSuppliersProps) {
  const [data, setData] =
    useState<Supplier[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const loadData = useCallback(
    async () => {
      if (!enabled) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const suppliers =
          await getSuppliers(mode);

        setData(suppliers);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Gagal memuat data supplier.";

        setError(message);
        console.error(
          "Load supplier data error:",
          error,
        );
      } finally {
        setLoading(false);
      }
    },
    [mode, enabled],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const save = useCallback(
    async (
      values: SupplierFormData,
      documents: File[] = [],
      supplierUuid?: string,
    ) => {
      setSaving(true);
      setError(null);

      try {
        const isEdit =
          Boolean(supplierUuid);

        const supplier = isEdit
          ? await updateSupplier(
              mode,
              supplierUuid!,
              values,
            )
          : await createSupplier(
              mode,
              values,
            );

        const savedUuid =
          supplier?.supplier_uuid ||
          supplierUuid;

        if (
          documents.length > 0 &&
          savedUuid
        ) {
          const documentUrls =
            await uploadSupplierDocuments(
              savedUuid,
              documents,
            );

          await updateSupplier(
            mode,
            savedUuid,
            {
              document_urls:
                documentUrls,
            },
          );
        }

        await loadData();

        return supplier;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Gagal menyimpan supplier.";

        setError(message);
        console.error(
          "Save supplier error:",
          error,
        );

        throw error;
      } finally {
        setSaving(false);
      }
    },
    [mode, loadData],
  );

  const remove = useCallback(
    async (
      supplierUuid: string,
    ) => {
      setDeleting(true);
      setError(null);

      try {
        await deleteSupplier(
          mode,
          supplierUuid,
        );

        await loadData();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Gagal menghapus supplier.";

        setError(message);
        console.error(
          "Delete supplier error:",
          error,
        );

        throw error;
      } finally {
        setDeleting(false);
      }
    },
    [mode, loadData],
  );

  const activeCount =
    data.filter(
      (supplier) =>
        supplier.is_active !== false,
    ).length;

  const inactiveCount =
    data.length - activeCount;

  return {
    data,
    loading,
    saving,
    deleting,
    error,
    activeCount,
    inactiveCount,
    loadData,
    save,
    remove,
  };
}