// ======================================================
// apps/web/shared/unit-features/brands/hooks/Brands.hooks.ts
// ======================================================

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  Brand,
  BrandsMode,
} from "../types/Brands.types";

import {
  applyTenantBrandDefault,
  applyUnitBrandDefault,
  createMasterBrand,
  createTenantCustomBrand,
  createUnitCustomBrand,
  deleteMasterBrand,
  deleteTenantBrand,
  deleteUnitBrand,
  getMasterBrands,
  getTenantBrands,
  getUnitBrands,
  toggleMasterBrand,
  toggleTenantBrand,
  toggleUnitBrand,
  updateMasterBrand,
  updateTenantBrand,
  updateUnitBrand,
} from "../services/brands.service";

// =====================================================
// TYPES
// =====================================================

type UseBrandsProps = {
  mode: BrandsMode;
  tenantId?: string;
  unitUuid?: string;
};

type BrandPayload = {
  name: string;
  kode?: string;
  description?: string;
};

// =====================================================
// HOOK
// =====================================================

export const useBrands = ({
  mode,
  tenantId,
  unitUuid,
}: UseBrandsProps) => {
  const [data, setData] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  // ===================================================
  // LOAD MASTER
  // ===================================================

  const loadMasterData =
    useCallback(async () => {
      try {
        setLoading(true);
        setErrorMessage(null);

        const items =
          await getMasterBrands();

        setData(items);
      } catch (error) {
        console.error(
          "LOAD MASTER BRANDS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil master brands.",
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
          await getTenantBrands(
            tenantId,
          );

        setData(items);
      } catch (error) {
        console.error(
          "LOAD TENANT BRANDS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil konfigurasi brand tenant.",
        );
      } finally {
        setLoading(false);
      }
    }, [tenantId]);

  // ===================================================
  // LOAD COMPANY UNIT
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
          await getUnitBrands(
            unitUuid,
          );

        setData(items);
      } catch (error) {
        console.error(
          "LOAD COMPANY UNIT BRANDS ERROR:",
          error,
        );

        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil konfigurasi brand company unit.",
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
        await loadMasterData();
        return;
      }

      if (mode === "TENANT") {
        await loadTenantData();
        return;
      }

      if (mode === "UNIT") {
        await loadUnitData();
      }
    }, [
      mode,
      loadMasterData,
      loadTenantData,
      loadUnitData,
    ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ===================================================
  // SAVE MASTER
  // ===================================================

  const saveMaster =
    useCallback(
      async (
        payload: BrandPayload,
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
            kode:
              payload.kode?.trim() ||
              undefined,
            description:
              payload.description?.trim() ||
              undefined,
          };

          if (editId) {
            await updateMasterBrand(
              editId,
              normalizedPayload,
            );
          } else {
            await createMasterBrand(
              normalizedPayload,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "SAVE MASTER BRAND ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan master brand.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [loadData],
    );

  // ===================================================
  // SAVE TENANT
  // ===================================================

  const saveTenant =
    useCallback(
      async (
        payload: BrandPayload,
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
            name: payload.name.trim(),
            kode:
              payload.kode?.trim() ||
              undefined,
            description:
              payload.description?.trim() ||
              undefined,
          };

          if (!editId) {
            await createTenantCustomBrand(
              tenantId,
              normalizedPayload,
            );
          } else {
            await updateTenantBrand(
              tenantId,
              editId,
              normalizedPayload,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "SAVE TENANT BRAND ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan konfigurasi brand tenant.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        tenantId,
        loadData,
      ],
    );

  // ===================================================
  // SAVE COMPANY UNIT
  // ===================================================

  const saveUnit =
    useCallback(
      async (
        payload: BrandPayload,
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
            name: payload.name.trim(),
            kode:
              payload.kode?.trim() ||
              undefined,
            description:
              payload.description?.trim() ||
              undefined,
          };

          if (!editId) {
            await createUnitCustomBrand(
              unitUuid,
              normalizedPayload,
            );
          } else {
            await updateUnitBrand(
              unitUuid,
              editId,
              normalizedPayload,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "SAVE COMPANY UNIT BRAND ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan konfigurasi brand company unit.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      },
      [
        unitUuid,
        loadData,
      ],
    );

  // ===================================================
  // SAVE
  // ===================================================

  const save =
    useCallback(
      async (
        payload: BrandPayload,
        editId?: string | null,
      ) => {
        if (mode === "SYSTEM") {
          await saveMaster(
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
        saveMaster,
        saveTenant,
        saveUnit,
      ],
    );

  // ===================================================
  // DEFAULT
  // ===================================================

  const useDefault =
    useCallback(async () => {
      if (
        mode === "TENANT" &&
        tenantId
      ) {
        try {
          setLoading(true);
          setErrorMessage(null);

          const returnedItems =
            await applyTenantBrandDefault(
              tenantId,
            );

          if (
            returnedItems.length
          ) {
            setData(
              returnedItems,
            );
          }

          await loadTenantData();
        } catch (error) {
          console.error(
            "APPLY TENANT BRAND DEFAULT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengambil brand default tenant.",
          );

          throw error;
        } finally {
          setLoading(false);
        }

        return;
      }

      if (
        mode === "UNIT" &&
        unitUuid
      ) {
        try {
          setLoading(true);
          setErrorMessage(null);

          const returnedItems =
            await applyUnitBrandDefault(
              unitUuid,
            );

          if (
            returnedItems.length
          ) {
            setData(
              returnedItems,
            );
          }

          await loadUnitData();
        } catch (error) {
          console.error(
            "APPLY MASTER BRAND DEFAULT ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengambil brand default.",
          );

          throw error;
        } finally {
          setLoading(false);
        }
      }
    }, [
      mode,
      tenantId,
      unitUuid,
      loadTenantData,
      loadUnitData,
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
            await deleteMasterBrand(
              id,
            );
          }

          if (
            mode === "TENANT" &&
            tenantId
          ) {
            await deleteTenantBrand(
              tenantId,
              id,
            );
          }

          if (
            mode === "UNIT" &&
            unitUuid
          ) {
            await deleteUnitBrand(
              unitUuid,
              id,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "DELETE BRAND ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menghapus brand.",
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
            await toggleMasterBrand(
              id,
            );
          }

          if (
            mode === "TENANT" &&
            tenantId
          ) {
            await toggleTenantBrand(
              tenantId,
              id,
            );
          }

          if (
            mode === "UNIT" &&
            unitUuid
          ) {
            await toggleUnitBrand(
              unitUuid,
              id,
            );
          }

          await loadData();
        } catch (error) {
          console.error(
            "TOGGLE BRAND ERROR:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengubah status brand.",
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
    loadMasterData,
    loadTenantData,
    loadUnitData,
    save,
    saveMaster,
    saveTenant,
    saveUnit,
    useDefault,
    remove,
    toggle,
    clearError,
  };
};
