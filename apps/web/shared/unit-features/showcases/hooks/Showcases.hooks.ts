//==================================================================
// apps\web\shared\unit-features\showcase\hooks\Showcases.hooks.ts
//==================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  createShowcase,
  deleteShowcase,
  getShowcaseWarehouses,
  getShowcases,
  updateShowcase,
} from "../services/showcases.service";

import type {
  Showcase,
  ShowcaseFormData,
  ShowcaseMode,
  ShowcaseWarehouseOption,
} from "../types/Showcases.types";

import {
  mapItems,
  normalizeItems,
  normalizeWarehouses,
} from "../utils/showcases.utils";

type UseShowcasesProps = {
  mode: ShowcaseMode;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
};

const createInitialForm = (
  mode: ShowcaseMode,
  entityId: string,
): ShowcaseFormData => ({
  tenant_id:
    mode === "TENANT"
      ? entityId
      : null,

  unit_uuid:
    mode === "UNIT"
      ? entityId
      : null,

  warehouseId: "",
  nama: "",
  description: "",
  sortOrder: "0",
  isActive: true,
});

export const useShowcases = ({
  mode,
  entityId,
  fetchUrl,
  saveUrl,
}: UseShowcasesProps) => {
  const [data, setData] =
    useState<Showcase[]>([]);

  const [warehouses, setWarehouses] =
    useState<ShowcaseWarehouseOption[]>(
      [],
    );

  const [form, setForm] =
    useState<ShowcaseFormData>(
      () =>
        createInitialForm(
          mode,
          entityId,
        ),
    );

  const [editId, setEditId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  //========================================================================
  // LOAD SHOWCASES
  //========================================================================

  const loadData = useCallback(
    async () => {
      if (!entityId) {
        setData([]);
        return;
      }

      try {
        const result =
          await getShowcases(
            fetchUrl,
            mode,
            entityId,
          );

        const items =
          mapItems(
            normalizeItems(result),
          );

        setData(items);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memuat data etalase.",
        );
      }
    },
    [
      fetchUrl,
      mode,
      entityId,
    ],
  );

  //========================================================================
  // LOAD WAREHOUSES
  //========================================================================

  const loadWarehouses =
    useCallback(async () => {
      if (!entityId) {
        setWarehouses([]);
        return;
      }

      try {
        const result =
          await getShowcaseWarehouses(
            mode,
            entityId,
          );

        const items =
          normalizeWarehouses(
            result,
          );

        setWarehouses(items);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memuat data gudang.",
        );
      }
    }, [
      mode,
      entityId,
    ]);

  //========================================================================
  // LOAD ALL
  //========================================================================

  const loadAll = useCallback(
    async () => {
      setLoading(true);
      setErrorMessage(null);

      try {
        await Promise.all([
          loadData(),
          loadWarehouses(),
        ]);
      } finally {
        setLoading(false);
      }
    },
    [
      loadData,
      loadWarehouses,
    ],
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  //========================================================================
  // RESET FORM WHEN CONTEXT CHANGES
  //========================================================================

  useEffect(() => {
    setForm(
      createInitialForm(
        mode,
        entityId,
      ),
    );

    setEditId(null);
  }, [
    mode,
    entityId,
  ]);

  //========================================================================
  // FORM CHANGE
  //========================================================================

  const handleFormChange =
    useCallback(
      (
        field: keyof ShowcaseFormData,
        value: string | boolean,
      ) => {
        setForm((current) => ({
          ...current,
          [field]: value,
        }));
      },
      [],
    );

  //========================================================================
  // RESET FORM
  //========================================================================

  const resetForm =
    useCallback(() => {
      setForm(
        createInitialForm(
          mode,
          entityId,
        ),
      );

      setEditId(null);
    }, [
      mode,
      entityId,
    ]);

  //========================================================================
  // CREATE FORM
  //========================================================================

  const openCreateForm =
    useCallback(() => {
      setErrorMessage(null);

      setForm(
        createInitialForm(
          mode,
          entityId,
        ),
      );

      setEditId(null);
    }, [
      mode,
      entityId,
    ]);

  //========================================================================
  // EDIT FORM
  //========================================================================

  const openEditForm =
    useCallback(
      (item: Showcase) => {
        setErrorMessage(null);

        setEditId(item.id);

        setForm({
          tenant_id:
            item.tenant_id ?? null,

          unit_uuid:
            item.unit_uuid ?? null,

          warehouseId:
            item.warehouse_id ?? "",

          nama:
            item.nama ?? "",

          description:
            item.description ?? "",

          sortOrder:
            String(
              item.sort_order ?? 0,
            ),

          isActive:
            item.is_active ?? true,
        });
      },
      [],
    );

  //========================================================================
  // SAVE
  //========================================================================

  const save = useCallback(
    async (
      formData: ShowcaseFormData,
      showcaseId?: string | null,
    ): Promise<boolean> => {
      if (!formData.warehouseId) {
        setErrorMessage(
          "Gudang wajib dipilih.",
        );

        return false;
      }

      if (!formData.nama.trim()) {
        setErrorMessage(
          "Nama etalase wajib diisi.",
        );

        return false;
      }

      if (mode === "TENANT") {
        formData = {
          ...formData,
          tenant_id: entityId,
          unit_uuid: null,
        };
      } else {
        formData = {
          ...formData,
          tenant_id: null,
          unit_uuid: entityId,
        };
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        if (showcaseId) {
          await updateShowcase(
            saveUrl,
            showcaseId,
            formData,
            mode,
          );
        } else {
          await createShowcase(
            saveUrl,
            formData,
            mode,
          );
        }

        await loadData();

        return true;
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menyimpan data etalase.",
        );

        return false;
      } finally {
        setLoading(false);
      }
    },
    [
      mode,
      entityId,
      saveUrl,
      loadData,
    ],
  );

  //========================================================================
  // DELETE
  //========================================================================

  const remove =
    useCallback(
      async (
        id: string,
      ): Promise<boolean> => {
        try {
          setLoading(true);
          setErrorMessage(null);

          await deleteShowcase(
            saveUrl,
            id,
          );

          await loadData();

          return true;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menghapus etalase.",
          );

          return false;
        } finally {
          setLoading(false);
        }
      },
      [
        saveUrl,
        loadData,
      ],
    );

  //========================================================================
  // CLEAR ERROR
  //========================================================================

  const clearError =
    useCallback(() => {
      setErrorMessage(null);
    }, []);

  return {
    mode,

    data,
    setData,

    warehouses,

    form,
    setForm,

    editId,

    loading,
    errorMessage,

    loadData,
    loadWarehouses,
    loadAll,

    handleFormChange,
    resetForm,
    openCreateForm,
    openEditForm,

    save,
    remove,
    clearError,
  };
};