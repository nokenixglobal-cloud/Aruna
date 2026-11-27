//==================================================================
// apps\web\shared\unit-features\warehouse\hooks\Warehouses.hooks.ts
//==================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  createWarehouse,
  deleteWarehouse,
  getWarehouseProductUnits,
  getWarehouses,
  updateWarehouse,
} from "../services/warehouses.service";

import type {
  Warehouse,
  WarehouseFormData,
  WarehouseMode,
  WarehouseUnitsOption,
} from "../types/Warehouses.types";

import {
  formatNumberInput,
  mapItems,
  normalizeItems,
  normalizeProductUnits,
} from "../utils/warehouses.utils";

type UseWarehousesProps = {
  mode: WarehouseMode;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
};

const createInitialForm = (
  mode: WarehouseMode,
  entityId: string,
): WarehouseFormData => ({
  tenant_id:
    mode === "TENANT"
      ? entityId
      : null,

  unit_uuid:
    mode === "UNIT"
      ? entityId
      : null,

  kode: "",
  nama: "",
  description: "",
  kapasitas: "",
  suhu: "",
  productUnitId: "",
  alamat: "",
  isActive: true,
});

export const useWarehouses = ({
  mode,
  entityId,
  fetchUrl,
  saveUrl,
}: UseWarehousesProps) => {
  const [data, setData] =
    useState<Warehouse[]>([]);

  const [productUnits, setProductUnits] =
    useState<WarehouseUnitsOption[]>([]);

  const [form, setForm] =
    useState<WarehouseFormData>(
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
  // LOAD WAREHOUSES
  //========================================================================

  const loadData = useCallback(
    async () => {
      if (!entityId) {
        setData([]);
        return;
      }

      try {
        const result =
          await getWarehouses(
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
            : "Gagal memuat data gudang.",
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
  // LOAD PRODUCT UNITS
  //========================================================================

  const loadProductUnits =
    useCallback(async () => {
      if (!entityId) {
        setProductUnits([]);
        return;
      }

      try {
        const result =
          await getWarehouseProductUnits(
            mode,
            entityId,
          );

        const items =
          normalizeProductUnits(result);

        setProductUnits(items);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memuat satuan kapasitas.",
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
          loadProductUnits(),
        ]);
      } finally {
        setLoading(false);
      }
    },
    [
      loadData,
      loadProductUnits,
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
        field: keyof WarehouseFormData,
        value: string | boolean,
      ) => {
        setForm((current) => {
          if (
            field === "kapasitas" &&
            typeof value === "string"
          ) {
            return {
              ...current,
              kapasitas:
                formatNumberInput(value),
            };
          }

          return {
            ...current,
            [field]: value,
          };
        });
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
      (item: Warehouse) => {
        setErrorMessage(null);

        setEditId(item.id);

        setForm({
          tenant_id:
            item.tenant_id ?? null,

          unit_uuid:
            item.unit_uuid ?? null,

          kode:
            item.kode ?? "",

          nama:
            item.nama ?? "",

          description:
            item.description ?? "",

          kapasitas:
            formatNumberInput(
              item.kapasitas ?? "",
            ),

          suhu:
            item.suhu ?? "",

          productUnitId:
            item.product_unit_id ?? "",

          alamat:
            item.alamat ?? "",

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
      formData: WarehouseFormData,
      warehouseId?: string | null,
    ): Promise<boolean> => {
      if (!formData.nama.trim()) {
        setErrorMessage(
          "Nama gudang wajib diisi.",
        );

        return false;
      }

      if (!formData.alamat.trim()) {
        setErrorMessage(
          "Alamat gudang wajib diisi.",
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

        if (warehouseId) {
          await updateWarehouse(
            saveUrl,
            warehouseId,
            formData,
            mode,
          );
        } else {
          await createWarehouse(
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
            : "Gagal menyimpan data gudang.",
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

          await deleteWarehouse(
            saveUrl,
            id,
          );

          await loadData();

          return true;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menghapus gudang.",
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

    productUnits,

    form,
    setForm,

    editId,

    loading,
    errorMessage,

    loadData,
    loadProductUnits,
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

