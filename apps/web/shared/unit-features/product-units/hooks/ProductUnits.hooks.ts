// ======================================================
// apps/web/shared/unit-features/product-units/hooks/ProductUnits.hooks.ts
// ======================================================

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  ProductUnit,
  ProductUnitsMode,
} from "../types/ProductUnits.types";

import {
  applyTenantProductUnitDefault,
  applyUnitProductUnitDefault,
  createMasterProductUnit,
  createTenantCustomProductUnit,
  createUnitCustomProductUnit,
  deleteMasterProductUnit,
  deleteTenantProductUnit,
  deleteUnitProductUnit,
  getMasterProductUnits,
  getTenantProductUnits,
  getUnitProductUnits,
  toggleMasterProductUnit,
  toggleTenantProductUnit,
  toggleUnitProductUnit,
  updateMasterProductUnit,
  updateTenantProductUnits,
  updateUnitProductUnits,
} from "../services/productUnits.service";

// =====================================================
// TYPES
// =====================================================

type UseProductUnitsProps = {
  mode: ProductUnitsMode;
  tenantId?: string;
  unitUuid?: string;
};

type ProductUnitPayload = {
  name: string;
  symbol?: string;
  description?: string;
};

// =====================================================
// HOOK
// =====================================================

export const useProductUnits = ({
  mode,
  tenantId,
  unitUuid,
}: UseProductUnitsProps) => {
  const [data, setData] =
    useState<ProductUnit[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  // ===================================================
  // LOAD SYSTEM
  // ===================================================

  const loadSystemData =
    useCallback(async () => {
      try {
        setLoading(true);
        setErrorMessage(null);

        const items =
          await getMasterProductUnits();

        setData(items);
      } catch (error) {
        console.error(
          "LOAD SYSTEM PRODUCT UNITS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil master product units.",
        );
      } finally {
        setLoading(false);
      }
    }, []);

  // ===================================================
  // LOAD TENANT
  // ===================================================

  const loadTenantData =
    useCallback(async () => {
      if (!tenantId) {
        setData([]);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        const items =
          await getTenantProductUnits(
            tenantId,
          );

        setData(items);
      } catch (error) {
        console.error(
          "LOAD TENANT PRODUCT UNITS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil konfigurasi tenant.",
        );
      } finally {
        setLoading(false);
      }
    }, [tenantId]);

  // ===================================================
  // LOAD UNIT
  // ===================================================

  const loadUnitData =
    useCallback(async () => {
      if (!unitUuid) {
        setData([]);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        const items =
          await getUnitProductUnits(
            unitUuid,
          );

        setData(items);
      } catch (error) {
        console.error(
          "LOAD UNIT PRODUCT UNITS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil konfigurasi company unit.",
        );
      } finally {
        setLoading(false);
      }
    }, [unitUuid]);

  // ===================================================
  // LOAD DATA
  // ===================================================

  const loadData =
    useCallback(async () => {
      if (mode === "SYSTEM") {
        await loadSystemData();
        return;
      }

      if (mode === "TENANT") {
        await loadTenantData();
        return;
      }

      if (mode === "UNIT") {
        await loadUnitData();
        return;
      }

      setData([]);
    }, [
      mode,
      loadSystemData,
      loadTenantData,
      loadUnitData,
    ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ===================================================
  // SAVE SYSTEM
  // ===================================================

  const saveSystem =
    useCallback(
      async (
        payload: ProductUnitPayload,
        editId?: string | null,
      ) => {
        if (!payload.name.trim()) {
          return;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          const normalizedPayload = {
            name: payload.name.trim(),

            symbol: 
              payload.symbol?.trim() ||
              undefined,

            description:
              payload.description?.trim() ||
              undefined,
          };

          if (editId) {
            await updateMasterProductUnit(
              editId,
              normalizedPayload,
            );
          } else {
            await createMasterProductUnit(
              normalizedPayload,
            );
          }

          await loadSystemData();
        } catch (error) {
          console.error(
            "SAVE SYSTEM PRODUCT UNIT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan master product unit.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [loadSystemData],
    );

  // ===================================================
  // SAVE TENANT
  // ===================================================

  const saveTenant =
    useCallback(
      async (
        payload: ProductUnitPayload,
        editId?: string | null,
      ) => {
        if (
          !tenantId ||
          !payload.name.trim()
        ) {
          return;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          const normalizedPayload = {
            name:
              payload.name.trim(),

            symbol:
              payload.symbol?.trim() ||
              undefined,

            description:
              payload.description?.trim() ||
              undefined,
          };

          // =============================================
          // CREATE CUSTOM
          // =============================================

          if (!editId) {
            await createTenantCustomProductUnit(
              tenantId,
              normalizedPayload,
            );

            await loadTenantData();
            return;
          }

          // =============================================
          // UPDATE EXISTING
          //
          // Pertahankan master_product_unit_id.
          // =============================================

          const updatedData =
            data.map(
              (item) =>
                item.id === editId
                  ? {
                      ...item,

                      name:
                        normalizedPayload.name,

                      symbol:
                        normalizedPayload.symbol ??
                        null,

                      description:
                        normalizedPayload.description ??
                        null,

                      master_product_unit_id:
                        item.master_product_unit_id ??
                        null,
                    }
                  : item,
            );

          await updateTenantProductUnits(
            tenantId,
            updatedData,
          );

          await loadTenantData();
        } catch (error) {
          console.error(
            "SAVE TENANT PRODUCT UNIT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan konfigurasi tenant.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        tenantId,
        data,
        loadTenantData,
      ],
    );

  // ===================================================
  // SAVE UNIT
  // ===================================================

  const saveUnit =
    useCallback(
      async (
        payload: ProductUnitPayload,
        editId?: string | null,
      ) => {
        if (
          !unitUuid ||
          !payload.name.trim()
        ) {
          return;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          const normalizedPayload = {
            name:
              payload.name.trim(),

            symbol:
              payload.symbol?.trim() ||
              undefined,

            description:
              payload.description?.trim() ||
              undefined,
          };

          // =============================================
          // CREATE CUSTOM
          // =============================================

          if (!editId) {
            await createUnitCustomProductUnit(
              unitUuid,
              normalizedPayload,
            );

            await loadUnitData();
            return;
          }

          // =============================================
          // UPDATE EXISTING
          //
          // Pertahankan master_product_unit_id.
          // =============================================

          const updatedData =
            data.map(
              (item) =>
                item.id === editId
                  ? {
                      ...item,

                      name:
                        normalizedPayload.name,

                      symbol:
                        normalizedPayload.symbol ??
                        null,

                      description:
                        normalizedPayload.description ??
                        null,

                      master_product_unit_id:
                        item.master_product_unit_id ??
                        null,
                    }
                  : item,
            );

          await updateUnitProductUnits(
            unitUuid,
            updatedData,
          );

          await loadUnitData();
        } catch (error) {
          console.error(
            "SAVE UNIT PRODUCT UNIT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan konfigurasi company unit.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        unitUuid,
        data,
        loadUnitData,
      ],
    );

  // ===================================================
  // SAVE
  // ===================================================

  const save =
    useCallback(
      async (
        payload: ProductUnitPayload,
        editId?: string | null,
      ) => {
        if (mode === "SYSTEM") {
          await saveSystem(
            payload,
            editId,
          );
          return;
        }

        if (mode === "TENANT") {
          await saveTenant(
            payload,
            editId,
          );
          return;
        }

        if (mode === "UNIT") {
          await saveUnit(
            payload,
            editId,
          );
        }
      },
      [
        mode,
        saveSystem,
        saveTenant,
        saveUnit,
      ],
    );

  // ===================================================
  // DEFAULT
  //
  // TENANT:
  //   applyMasterDefaultsForTenant()
  //
  // UNIT:
  //   applyMasterDefaults()
  //
  // Keduanya:
  //   - add missing
  //   - preserve custom
  //   - preserve inactive
  //   - no reset
  // ===================================================

  const useDefault =
    useCallback(async () => {
      try {
        setLoading(true);
        setErrorMessage(null);

        // =============================================
        // TENANT DEFAULT
        // =============================================

        if (
          mode === "TENANT" &&
          tenantId
        ) {
          const items =
            await applyTenantProductUnitDefault(
              tenantId,
            );

          setData(items);
          return;
        }

        // =============================================
        // UNIT DEFAULT
        // =============================================

        if (
          mode === "UNIT" &&
          unitUuid
        ) {
          const items =
            await applyUnitProductUnitDefault(
              unitUuid,
            );

          setData(items);
          return;
        }
      } catch (error) {
        console.error(
          "APPLY PRODUCT UNIT DEFAULT ERROR:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menerapkan default product unit.",
        );

        throw error;
      } finally {
        setLoading(false);
      }
    }, [
      mode,
      tenantId,
      unitUuid,
    ]);

  // ===================================================
  // DELETE
  // ===================================================

  const remove =
    useCallback(
      async (id: string) => {
        try {
          setLoading(true);
          setErrorMessage(null);

          if (mode === "SYSTEM") {
            await deleteMasterProductUnit(
              id,
            );
          }

          if (
            mode === "TENANT" &&
            tenantId
          ) {
            await deleteTenantProductUnit(
              tenantId,
              id,
            );
          }

          if (
            mode === "UNIT" &&
            unitUuid
          ) {
            await deleteUnitProductUnit(
              unitUuid,
              id,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "DELETE PRODUCT UNIT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menghapus product unit.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        tenantId,
        unitUuid,
        loadData,
      ],
    );

  // ===================================================
  // TOGGLE
  // ===================================================

  const toggle =
    useCallback(
      async (id: string) => {
        try {
          setLoading(true);
          setErrorMessage(null);

          if (mode === "SYSTEM") {
            await toggleMasterProductUnit(
              id,
            );
          }

          if (
            mode === "TENANT" &&
            tenantId
          ) {
            await toggleTenantProductUnit(
              tenantId,
              id,
            );
          }

          if (
            mode === "UNIT" &&
            unitUuid
          ) {
            await toggleUnitProductUnit(
              unitUuid,
              id,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "TOGGLE PRODUCT UNIT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengubah status product unit.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        mode,
        tenantId,
        unitUuid,
        loadData,
      ],
    );

  // ===================================================
  // CLEAR ERROR
  // ===================================================

  const clearError =
    useCallback(() => {
      setErrorMessage(null);
    }, []);

  // ===================================================
  // RETURN
  // ===================================================

  return {
    data,
    setData,

    loading,
    errorMessage,

    loadData,
    loadSystemData,
    loadTenantData,
    loadUnitData,

    save,
    saveSystem,
    saveTenant,
    saveUnit,

    useDefault,

    remove,
    toggle,

    clearError,
  };
};