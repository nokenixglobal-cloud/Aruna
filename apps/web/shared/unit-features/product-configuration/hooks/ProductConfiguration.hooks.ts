// ======================================================
// apps/web/shared/unit-features/product-configuration/hooks/ProductConfiguration.hooks.ts
// ======================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  createMasterProductCategory,
  createMasterProductType,
  createProductCategoryConfiguration,
  createProductTypeConfiguration,
  deleteMasterProductCategory,
  deleteMasterProductType,
  deleteProductCategoryConfiguration,
  deleteProductTypeConfiguration,
  getMasterProductCategories,
  getMasterProductTypes,
  getProductCategoryConfigurations,
  getProductTypeConfigurations,
  getTenantProductCategoryConfigurations,
  getTenantProductTypeConfigurations,
  getUnitProductCategoryConfigurations,
  getUnitProductTypeConfigurations,
  toggleMasterProductCategory,
  toggleMasterProductType,
  toggleProductCategoryConfiguration,
  toggleProductTypeConfiguration,
  updateMasterProductCategory,
  updateMasterProductType,
  updateProductCategoryConfiguration,
  updateProductTypeConfiguration,
} from "../services/productConfiguration.service";

import type {
  ProductCategory,
  ProductCategoryConfiguration,
  ProductCategoryConfigurationPayload,
  ProductType,
  ProductTypeConfiguration,
  ProductTypeConfigurationPayload,
  ProductCategoryPayload,
  ProductTypePayload,
  UpdateProductCategoryConfigurationPayload,
  UpdateProductTypeConfigurationPayload,
} from "../types/ProductConfiguration.types";

// =====================================================
// GENERIC ERROR
// =====================================================

function getErrorMessage(
  error: unknown,
): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Terjadi kesalahan.";
}

// =====================================================
// MASTER PRODUCT CATEGORIES
// =====================================================

export function useMasterProductCategories() {
  const [items, setItems] =
    useState<ProductCategory[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
        const result =
          await getMasterProductCategories();

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// MASTER PRODUCT CATEGORY ACTIONS
// =====================================================

export function useMasterProductCategoryActions() {
  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const execute = useCallback(
    async <T,>(
      action: () => Promise<T>,
    ): Promise<T> => {
      setLoading(true);
      setError(null);

      try {
        return await action();
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    (payload: ProductCategoryPayload) =>
      execute(() =>
        createMasterProductCategory(
          payload,
        ),
      ),
    [execute],
  );

  const update = useCallback(
    (
      id: string,
      payload: Partial<ProductCategoryPayload>,
    ) =>
      execute(() =>
        updateMasterProductCategory(
          id,
          payload,
        ),
      ),
    [execute],
  );

  const remove = useCallback(
    (id: string) =>
      execute(() =>
        deleteMasterProductCategory(id),
      ),
    [execute],
  );

  const toggle = useCallback(
    (id: string) =>
      execute(() =>
        toggleMasterProductCategory(id),
      ),
    [execute],
  );

  return {
    create,
    update,
    remove,
    toggle,
    loading,
    error,
  };
}

// =====================================================
// MASTER PRODUCT TYPES
// =====================================================

export function useMasterProductTypes() {
  const [items, setItems] =
    useState<ProductType[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
        const result =
          await getMasterProductTypes();

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// MASTER PRODUCT TYPE ACTIONS
// =====================================================

export function useMasterProductTypeActions() {
  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const execute = useCallback(
    async <T,>(
      action: () => Promise<T>,
    ): Promise<T> => {
      setLoading(true);
      setError(null);

      try {
        return await action();
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    (payload: ProductTypePayload) =>
      execute(() =>
        createMasterProductType(payload),
      ),
    [execute],
  );

  const update = useCallback(
    (
      id: string,
      payload: Partial<ProductTypePayload>,
    ) =>
      execute(() =>
        updateMasterProductType(
          id,
          payload,
        ),
      ),
    [execute],
  );

  const remove = useCallback(
    (id: string) =>
      execute(() =>
        deleteMasterProductType(id),
      ),
    [execute],
  );

  const toggle = useCallback(
    (id: string) =>
      execute(() =>
        toggleMasterProductType(id),
      ),
    [execute],
  );

  return {
    create,
    update,
    remove,
    toggle,
    loading,
    error,
  };
}

// =====================================================
// CATEGORY CONFIGURATION
//
// If no owner is supplied, no request is made.
//
// Valid scopes:
//
// TENANT:
//   tenantId
//
// UNIT:
//   companyId + unitUuid
// =====================================================

export function useProductCategoryConfigurations(
  tenantId?: string,
  companyId?: string,
  unitUuid?: string,
) {
  const [items, setItems] =
    useState<ProductCategoryConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      const hasTenant =
        Boolean(tenantId);

      const hasUnit =
        Boolean(companyId && unitUuid);

      if (!hasTenant && !hasUnit) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      if (hasTenant && hasUnit) {
        setItems([]);
        setError(
          "Owner configuration tidak valid.",
        );
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getProductCategoryConfigurations(
            tenantId,
            companyId,
            unitUuid,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [
      tenantId,
      companyId,
      unitUuid,
    ]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// TENANT CATEGORY CONFIGURATION
// =====================================================

export function useTenantProductCategoryConfigurations(
  tenantId?: string,
) {
  const [items, setItems] =
    useState<ProductCategoryConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      if (!tenantId) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getTenantProductCategoryConfigurations(
            tenantId,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [tenantId]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// UNIT CATEGORY CONFIGURATION
// =====================================================

export function useUnitProductCategoryConfigurations(
  unitUuid?: string,
) {
  const [items, setItems] =
    useState<ProductCategoryConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      if (!unitUuid) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getUnitProductCategoryConfigurations(
            unitUuid,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [unitUuid]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// CATEGORY CONFIGURATION ACTIONS
// =====================================================

export function useProductCategoryConfigurationActions() {
  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const execute = useCallback(
    async <T,>(
      action: () => Promise<T>,
    ): Promise<T> => {
      setLoading(true);
      setError(null);

      try {
        return await action();
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    (
      payload: ProductCategoryConfigurationPayload,
    ) =>
      execute(() =>
        createProductCategoryConfiguration(
          payload,
        ),
      ),
    [execute],
  );

  const update = useCallback(
    (
      id: string,
      payload: UpdateProductCategoryConfigurationPayload,
    ) =>
      execute(() =>
        updateProductCategoryConfiguration(
          id,
          payload,
        ),
      ),
    [execute],
  );

  const remove = useCallback(
    (id: string) =>
      execute(() =>
        deleteProductCategoryConfiguration(
          id,
        ),
      ),
    [execute],
  );

  const toggle = useCallback(
    (id: string) =>
      execute(() =>
        toggleProductCategoryConfiguration(
          id,
        ),
      ),
    [execute],
  );

  return {
    create,
    update,
    remove,
    toggle,
    loading,
    error,
  };
}

// =====================================================
// TYPE CONFIGURATION
// =====================================================

export function useProductTypeConfigurations(
  tenantId?: string,
  companyId?: string,
  unitUuid?: string,
  productCategoryConfigurationId?: string,
) {
  const [items, setItems] =
    useState<ProductTypeConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      const hasTenant =
        Boolean(tenantId);

      const hasUnit =
        Boolean(companyId && unitUuid);

      if (!hasTenant && !hasUnit) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      if (hasTenant && hasUnit) {
        setItems([]);
        setError(
          "Owner configuration tidak valid.",
        );
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getProductTypeConfigurations(
            tenantId,
            companyId,
            unitUuid,
            productCategoryConfigurationId,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [
      tenantId,
      companyId,
      unitUuid,
      productCategoryConfigurationId,
    ]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// TENANT TYPE CONFIGURATION
// =====================================================

export function useTenantProductTypeConfigurations(
  tenantId?: string,
) {
  const [items, setItems] =
    useState<ProductTypeConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      if (!tenantId) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getTenantProductTypeConfigurations(
            tenantId,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [tenantId]);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// UNIT TYPE CONFIGURATION
// =====================================================

export function useUnitProductTypeConfigurations(
  unitUuid?: string,
) {
  const [items, setItems] =
    useState<ProductTypeConfiguration[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const fetchItems =
    useCallback(async () => {
      if (!unitUuid) {
        setItems([]);
        setError(null);
        setLoading(false);

        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const result =
          await getUnitProductTypeConfigurations(
            unitUuid,
          );

        setItems(result);

        return result;
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);
        setItems([]);

        return [];
      } finally {
        setLoading(false);
      }
    }, [unitUuid]);

  useEffect(() => {
    void fetchItems();
  }, [unitUuid, fetchItems]);

  return {
    items,
    loading,
    error,
    refetch: fetchItems,
  };
}

// =====================================================
// TYPE CONFIGURATION ACTIONS
// =====================================================

export function useProductTypeConfigurationActions() {
  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const execute = useCallback(
    async <T,>(
      action: () => Promise<T>,
    ): Promise<T> => {
      setLoading(true);
      setError(null);

      try {
        return await action();
      } catch (error) {
        const message =
          getErrorMessage(error);

        setError(message);

        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    (
      payload: ProductTypeConfigurationPayload,
    ) =>
      execute(() =>
        createProductTypeConfiguration(
          payload,
        ),
      ),
    [execute],
  );

  const update = useCallback(
    (
      id: string,
      payload: UpdateProductTypeConfigurationPayload,
    ) =>
      execute(() =>
        updateProductTypeConfiguration(
          id,
          payload,
        ),
      ),
    [execute],
  );

  const remove = useCallback(
    (id: string) =>
      execute(() =>
        deleteProductTypeConfiguration(id),
      ),
    [execute],
  );

  const toggle = useCallback(
    (id: string) =>
      execute(() =>
        toggleProductTypeConfiguration(id),
      ),
    [execute],
  );

  return {
    create,
    update,
    remove,
    toggle,
    loading,
    error,
  };
}