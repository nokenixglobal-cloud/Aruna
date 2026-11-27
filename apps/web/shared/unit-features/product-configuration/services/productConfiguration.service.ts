// ======================================================
// apps/web/shared/unit-features/product-configuration/services/productConfiguration.service.ts
// ======================================================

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

import {
  mapCategory,
  mapCategoryConfiguration,
  mapType,
  mapTypeConfiguration,
  normalizeItems,
} from "../utils/productConfiguration.utils";

// =====================================================
// API
// =====================================================

const configured =
  process.env.NEXT_PUBLIC_API_URL?.trim();

const API_BASE =
  configured || "http://localhost:4000/api";

// =====================================================
// HELPERS
// =====================================================

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(
    `${API_BASE}${path}`,
    {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers ?? {}),
      },
    },
  );

  let result: unknown = null;

  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "message" in result
        ? String(
            (
              result as {
                message?: unknown;
              }
            ).message ?? "Request gagal",
          )
        : "Request gagal";

    throw new Error(message);
  }

  return result as T;
}

// =====================================================
// RESPONSE NORMALIZERS
// =====================================================

function unwrapItem<T>(
  result: unknown,
  mapper: (item: unknown) => T,
): T {
  if (
    result &&
    typeof result === "object" &&
    "data" in result
  ) {
    const data = (
      result as {
        data?: unknown;
      }
    ).data;

    if (Array.isArray(data)) {
      return mapper(data[0]);
    }

    return mapper(data);
  }

  return mapper(result);
}

function normalizeCategoryResult(
  result: unknown,
): ProductCategory[] {
  return normalizeItems<unknown>(result).map(
    (item) =>
      mapCategory(
        item as Partial<ProductCategory>,
      ),
  );
}

function normalizeTypeResult(
  result: unknown,
): ProductType[] {
  return normalizeItems<unknown>(result).map(
    (item) =>
      mapType(
        item as Partial<ProductType>,
      ),
  );
}

function normalizeCategoryConfigurationResult(
  result: unknown,
): ProductCategoryConfiguration[] {
  return normalizeItems<unknown>(result).map(
    (item) =>
      mapCategoryConfiguration(
        item as Partial<ProductCategoryConfiguration>,
      ),
  );
}

function normalizeTypeConfigurationResult(
  result: unknown,
): ProductTypeConfiguration[] {
  return normalizeItems<unknown>(result).map(
    (item) =>
      mapTypeConfiguration(
        item as Partial<ProductTypeConfiguration>,
      ),
  );
}

// =====================================================
// MASTER PRODUCT CATEGORIES
// =====================================================

export async function getMasterProductCategories(): Promise<
  ProductCategory[]
> {
  const result = await request<unknown>(
    "/master/product-categories",
  );

  return normalizeCategoryResult(result);
}

export async function getMasterProductCategory(
  id: string,
): Promise<ProductCategory | null> {
  const result = await request<unknown>(
    `/master/product-categories/${id}`,
  );

  if (
    result === null ||
    result === undefined
  ) {
    return null;
  }

  return unwrapItem(
    result,
    (item) =>
      mapCategory(
        item as Partial<ProductCategory>,
      ),
  );
}

export async function createMasterProductCategory(
  payload: ProductCategoryPayload,
): Promise<ProductCategory> {
  const result = await request<unknown>(
    "/master/product-categories",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapCategory(
        item as Partial<ProductCategory>,
      ),
  );
}

export async function updateMasterProductCategory(
  id: string,
  payload: Partial<ProductCategoryPayload>,
): Promise<ProductCategory> {
  const result = await request<unknown>(
    `/master/product-categories/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapCategory(
        item as Partial<ProductCategory>,
      ),
  );
}

export async function deleteMasterProductCategory(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/master/product-categories/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function toggleMasterProductCategory(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/master/product-categories/${id}/toggle`,
    {
      method: "PATCH",
    },
  );
}

// =====================================================
// MASTER PRODUCT TYPES
// =====================================================

export async function getMasterProductTypes(): Promise<
  ProductType[]
> {
  const result = await request<unknown>(
    "/master/product-types",
  );

  return normalizeTypeResult(result);
}

export async function getMasterProductType(
  id: string,
): Promise<ProductType | null> {
  const result = await request<unknown>(
    `/master/product-types/${id}`,
  );

  if (
    result === null ||
    result === undefined
  ) {
    return null;
  }

  return unwrapItem(
    result,
    (item) =>
      mapType(
        item as Partial<ProductType>,
      ),
  );
}

export async function createMasterProductType(
  payload: ProductTypePayload,
): Promise<ProductType> {
  const result = await request<unknown>(
    "/master/product-types",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapType(
        item as Partial<ProductType>,
      ),
  );
}

export async function updateMasterProductType(
  id: string,
  payload: Partial<ProductTypePayload>,
): Promise<ProductType> {
  const result = await request<unknown>(
    `/master/product-types/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapType(
        item as Partial<ProductType>,
      ),
  );
}

export async function deleteMasterProductType(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/master/product-types/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function toggleMasterProductType(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/master/product-types/${id}/toggle`,
    {
      method: "PATCH",
    },
  );
}

// =====================================================
// CATEGORY CONFIGURATION
//
// TENANT
//   tenant_id = value
//   company_id = null
//   unit_uuid = null
//
// UNIT
//   tenant_id = null
//   company_id = value
//   unit_uuid = value
// =====================================================

export async function getProductCategoryConfigurations(
  tenantId?: string,
  companyId?: string,
  unitUuid?: string,
): Promise<ProductCategoryConfiguration[]> {
  const params = new URLSearchParams();

  if (tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (companyId) {
    params.set("company_id", companyId);
  }

  if (unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  const query = params.toString();

  const result = await request<unknown>(
    `/productions/product-categories-configuration${
      query ? `?${query}` : ""
    }`,
  );

  return normalizeCategoryConfigurationResult(
    result,
  );
}

export async function getTenantProductCategoryConfigurations(
  tenantId: string,
): Promise<ProductCategoryConfiguration[]> {
  return getProductCategoryConfigurations(
    tenantId,
  );
}

export async function getUnitProductCategoryConfigurations(
  unitUuid: string,
): Promise<ProductCategoryConfiguration[]> {
  const result = await request<unknown>(
    `/productions/product-categories-configuration/unit/${unitUuid}`,
  );

  return normalizeCategoryConfigurationResult(
    result,
  );
}

export async function getProductCategoryConfiguration(
  id: string,
): Promise<ProductCategoryConfiguration | null> {
  const result = await request<unknown>(
    `/productions/product-categories-configuration/${id}`,
  );

  if (
    result === null ||
    result === undefined
  ) {
    return null;
  }

  return unwrapItem(
    result,
    (item) =>
      mapCategoryConfiguration(
        item as Partial<ProductCategoryConfiguration>,
      ),
  );
}

export async function createProductCategoryConfiguration(
  payload: ProductCategoryConfigurationPayload,
): Promise<ProductCategoryConfiguration> {
  const result = await request<unknown>(
    "/productions/product-categories-configuration",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapCategoryConfiguration(
        item as Partial<ProductCategoryConfiguration>,
      ),
  );
}

export async function updateProductCategoryConfiguration(
  id: string,
  payload: UpdateProductCategoryConfigurationPayload,
): Promise<ProductCategoryConfiguration> {
  const result = await request<unknown>(
    `/productions/product-categories-configuration/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapCategoryConfiguration(
        item as Partial<ProductCategoryConfiguration>,
      ),
  );
}

export async function deleteProductCategoryConfiguration(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/productions/product-categories-configuration/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function toggleProductCategoryConfiguration(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/productions/product-categories-configuration/${id}/toggle`,
    {
      method: "PATCH",
    },
  );
}

// =====================================================
// TYPE CONFIGURATION
// =====================================================

export async function getProductTypeConfigurations(
  tenantId?: string,
  companyId?: string,
  unitUuid?: string,
  productCategoryConfigurationId?: string,
): Promise<ProductTypeConfiguration[]> {
  const params = new URLSearchParams();

  if (tenantId) {
    params.set("tenant_id", tenantId);
  }

  if (companyId) {
    params.set("company_id", companyId);
  }

  if (unitUuid) {
    params.set("unit_uuid", unitUuid);
  }

  if (productCategoryConfigurationId) {
    params.set(
      "product_category_configuration_id",
      productCategoryConfigurationId,
    );
  }

  const query = params.toString();

  const result = await request<unknown>(
    `/productions/product-types-configuration${
      query ? `?${query}` : ""
    }`,
  );

  return normalizeTypeConfigurationResult(
    result,
  );
}

export async function getTenantProductTypeConfigurations(
  tenantId: string,
): Promise<ProductTypeConfiguration[]> {
  return getProductTypeConfigurations(
    tenantId,
  );
}

export async function getUnitProductTypeConfigurations(
  unitUuid: string,
): Promise<ProductTypeConfiguration[]> {
  const result = await request<unknown>(
    `/productions/product-types-configuration/unit/${unitUuid}`,
  );

  return normalizeTypeConfigurationResult(
    result,
  );
}

export async function getProductTypeConfigurationsByCategory(
  categoryConfigurationId: string,
): Promise<ProductTypeConfiguration[]> {
  const result = await request<unknown>(
    `/productions/product-types-configuration/category/${categoryConfigurationId}`,
  );

  return normalizeTypeConfigurationResult(
    result,
  );
}

export async function getProductTypeConfiguration(
  id: string,
): Promise<ProductTypeConfiguration | null> {
  const result = await request<unknown>(
    `/productions/product-types-configuration/${id}`,
  );

  if (
    result === null ||
    result === undefined
  ) {
    return null;
  }

  return unwrapItem(
    result,
    (item) =>
      mapTypeConfiguration(
        item as Partial<ProductTypeConfiguration>,
      ),
  );
}

export async function createProductTypeConfiguration(
  payload: ProductTypeConfigurationPayload,
): Promise<ProductTypeConfiguration> {
  const result = await request<unknown>(
    "/productions/product-types-configuration",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapTypeConfiguration(
        item as Partial<ProductTypeConfiguration>,
      ),
  );
}

export async function updateProductTypeConfiguration(
  id: string,
  payload: UpdateProductTypeConfigurationPayload,
): Promise<ProductTypeConfiguration> {
  const result = await request<unknown>(
    `/productions/product-types-configuration/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );

  return unwrapItem(
    result,
    (item) =>
      mapTypeConfiguration(
        item as Partial<ProductTypeConfiguration>,
      ),
  );
}

export async function deleteProductTypeConfiguration(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/productions/product-types-configuration/${id}`,
    {
      method: "DELETE",
    },
  );
}

export async function toggleProductTypeConfiguration(
  id: string,
): Promise<void> {
  await request<unknown>(
    `/productions/product-types-configuration/${id}/toggle`,
    {
      method: "PATCH",
    },
  );
}

