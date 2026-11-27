// ======================================================
// apps/web/shared/unit-features/product-configuration/utils/productConfiguration.utils.ts
// ======================================================

import type {
  ProductCategory,
  ProductCategoryConfiguration,
  ProductCategoryConfigurationWithTypes,
  ProductType,
  ProductTypeConfiguration,
} from "../types/ProductConfiguration.types";

// =====================================================
// NORMALIZE API RESULT
// =====================================================

export function normalizeItems<T>(
  result: unknown,
): T[] {
  if (Array.isArray(result)) {
    return result as T[];
  }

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

    return Array.isArray(data)
      ? (data as T[])
      : [];
  }

  return [];
}

// =====================================================
// NULL-SAFE STRING
// =====================================================

function nullableString(
  value: unknown,
): string | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  return String(value);
}

// =====================================================
// REQUIRED STRING
// =====================================================

function requiredString(
  value: unknown,
): string {
  return String(value ?? "");
}

// =====================================================
// MASTER CATEGORY
// =====================================================

export function mapCategory(
  item: Partial<ProductCategory> & {
    id?: unknown;
    code?: unknown;
    name?: unknown;
    description?: unknown;
    icon?: unknown;
    is_active?: unknown;
    sort_order?: unknown;
  },
): ProductCategory {
  return {
    id: requiredString(item.id),

    code: requiredString(item.code),

    name: requiredString(item.name),

    description:
      item.description != null
        ? String(item.description)
        : null,
    icon:
      nullableString(item.icon),    

    is_active:
      Boolean(item.is_active),

    sort_order:
      Number(item.sort_order ?? 0),
  };
}

// =====================================================
// MASTER TYPE
// =====================================================

export function mapType(
  item: Partial<ProductType> & {
    id?: unknown;
    product_category_id?: unknown;
    code?: unknown;
    name?: unknown;
    description?: unknown;
    icon?: unknown;
    is_active?: unknown;
    sort_order?: unknown;
  },
): ProductType {
  return {
    id: requiredString(item.id),

    product_category_id:
      requiredString(
        item.product_category_id,
      ),

    code: requiredString(item.code),

    name: requiredString(item.name),

    description:
      item.description != null
        ? String(item.description)
        : null,
    icon:
      nullableString(item.icon),
    is_active:
      Boolean(item.is_active),

    sort_order:
      Number(item.sort_order ?? 0),
  };
}

// =====================================================
// CATEGORY CONFIGURATION
//
// Ownership:
//
// TENANT
//   tenant_id != null
//   company_id == null
//   unit_uuid == null
//
// UNIT
//   tenant_id == null
//   company_id != null
//   unit_uuid != null
// =====================================================

export function mapCategoryConfiguration(
  item: Partial<ProductCategoryConfiguration> & {
    id?: unknown;
    tenant_id?: unknown;
    company_id?: unknown;
    unit_uuid?: unknown;
    master_product_category_id?: unknown;
    is_custom?: unknown;
    code?: unknown;
    name?: unknown;
    description?: unknown;
    icon?: unknown;
    is_active?: unknown;
    sort_order?: unknown;
    created_at?: unknown;
    updated_at?: unknown;
    deleted_at?: unknown;
  },
): ProductCategoryConfiguration {
  return {
    id: requiredString(item.id),

    tenant_id:
      nullableString(item.tenant_id),

    company_id:
      nullableString(item.company_id),

    unit_uuid:
      nullableString(item.unit_uuid),

    master_product_category_id:
      nullableString(
        item.master_product_category_id,
      ),

    is_custom:
      Boolean(item.is_custom),

    code:
      requiredString(item.code),

    name:
      requiredString(item.name),

    description:
      item.description != null
        ? String(item.description)
        : null,
    icon:
      nullableString(item.icon),
    is_active:
      item.is_active === undefined
        ? true
        : Boolean(item.is_active),

    sort_order:
      Number(item.sort_order ?? 0),

    created_at:
      item.created_at != null
        ? String(item.created_at)
        : undefined,

    updated_at:
      item.updated_at != null
        ? String(item.updated_at)
        : undefined,

    deleted_at:
      item.deleted_at != null
        ? String(item.deleted_at)
        : null,
  };
}

// =====================================================
// TYPE CONFIGURATION
//
// Ownership:
//
// TENANT
//   tenant_id != null
//   company_id == null
//   unit_uuid == null
//
// UNIT
//   tenant_id == null
//   company_id != null
//   unit_uuid != null
// =====================================================

export function mapTypeConfiguration(
  item: Partial<ProductTypeConfiguration> & {
    id?: unknown;
    tenant_id?: unknown;
    company_id?: unknown;
    unit_uuid?: unknown;
    product_category_configuration_id?: unknown;
    master_product_type_id?: unknown;
    is_custom?: unknown;
    code?: unknown;
    name?: unknown;
    description?: unknown;
    icon?: unknown;
    is_active?: unknown;
    sort_order?: unknown;
    created_at?: unknown;
    updated_at?: unknown;
    deleted_at?: unknown;
  },
): ProductTypeConfiguration {
  return {
    id:
      requiredString(item.id),

    tenant_id:
      nullableString(item.tenant_id),

    company_id:
      nullableString(item.company_id),

    unit_uuid:
      nullableString(item.unit_uuid),

    product_category_configuration_id:
      requiredString(
        item.product_category_configuration_id,
      ),

    master_product_type_id:
      nullableString(
        item.master_product_type_id,
      ),

    is_custom:
      Boolean(item.is_custom),

    code:
      requiredString(item.code),

    name:
      requiredString(item.name),

    description:
      item.description != null
        ? String(item.description)
        : null,
    icon:
      nullableString(item.icon),
    is_active:
      item.is_active === undefined
        ? true
        : Boolean(item.is_active),

    sort_order:
      Number(item.sort_order ?? 0),

    created_at:
      item.created_at != null
        ? String(item.created_at)
        : undefined,

    updated_at:
      item.updated_at != null
        ? String(item.updated_at)
        : undefined,

    deleted_at:
      item.deleted_at != null
        ? String(item.deleted_at)
        : null,
  };
}

// =====================================================
// CATEGORY CONFIGURATION TREE
// =====================================================

export function buildCategoryConfigurationTree(
  categories: ProductCategoryConfiguration[],
  types: ProductTypeConfiguration[],
): ProductCategoryConfigurationWithTypes[] {
  return categories.map(
    (category) => ({
      ...category,

      product_types:
        types.filter(
          (type) =>
            String(
              type.product_category_configuration_id,
            ) === String(category.id),
        ),
    }),
  );
}

// =====================================================
// GET TYPES FOR CATEGORY
// =====================================================

export function getTypesForCategory(
  types: ProductTypeConfiguration[],
  categoryConfigurationId: string,
): ProductTypeConfiguration[] {
  return types.filter(
    (type) =>
      String(
        type.product_category_configuration_id,
      ) === String(categoryConfigurationId),
  );
}

// =====================================================
// DEFAULT CONFIGURATION CHECK
//
// Default means configuration is using master data,
// not custom data.
//
// Category:
//   is_custom = false
//   master_product_category_id != null
//
// Type:
//   is_custom = false
//   master_product_type_id != null
// =====================================================

export function hasDefaultConfiguration(
  categories: ProductCategoryConfiguration[],
  types: ProductTypeConfiguration[] = [],
): boolean {
  if (categories.length === 0) {
    return false;
  }

  const categoriesUseMaster =
    categories.every(
      (category) =>
        category.is_custom !== true &&
        category.master_product_category_id != null,
    );

  if (!categoriesUseMaster) {
    return false;
  }

  if (types.length === 0) {
    return true;
  }

  return types.every(
    (type) =>
      type.is_custom !== true &&
      type.master_product_type_id != null,
  );
}

// =====================================================
// CUSTOM CHECKS
// =====================================================

export function isCustomCategory(
  category: ProductCategoryConfiguration,
): boolean {
  return (
    category.is_custom === true ||
    category.master_product_category_id == null
  );
}

export function isCustomType(
  type: ProductTypeConfiguration,
): boolean {
  return (
    type.is_custom === true ||
    type.master_product_type_id == null
  );
}

// =====================================================
// MASTER CHECKS
// =====================================================

export function isMasterCategoryConfiguration(
  category: ProductCategoryConfiguration,
): boolean {
  return (
    category.is_custom === false &&
    category.master_product_category_id != null
  );
}

export function isMasterTypeConfiguration(
  type: ProductTypeConfiguration,
): boolean {
  return (
    type.is_custom === false &&
    type.master_product_type_id != null
  );
}

// =====================================================
// OWNER SCOPE
// =====================================================

export type ProductConfigurationOwnerScope =
  | "TENANT"
  | "UNIT"
  | null;

export function getConfigurationOwnerScope(
  item:
    | ProductCategoryConfiguration
    | ProductTypeConfiguration,
): ProductConfigurationOwnerScope {
  if (
    item.tenant_id != null &&
    item.company_id == null &&
    item.unit_uuid == null
  ) {
    return "TENANT";
  }

  if (
    item.tenant_id == null &&
    item.company_id != null &&
    item.unit_uuid != null
  ) {
    return "UNIT";
  }

  return null;
}

// =====================================================
// OWNER VALIDATION
// =====================================================

export function isTenantConfiguration(
  item:
    | ProductCategoryConfiguration
    | ProductTypeConfiguration,
): boolean {
  return (
    item.tenant_id != null &&
    item.company_id == null &&
    item.unit_uuid == null
  );
}

export function isUnitConfiguration(
  item:
    | ProductCategoryConfiguration
    | ProductTypeConfiguration,
): boolean {
  return (
    item.tenant_id == null &&
    item.company_id != null &&
    item.unit_uuid != null
  );
}

// =====================================================
// CREATE CUSTOM ID
// =====================================================

export function createCustomId(
  prefix = "custom",
): string {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

// =====================================================
// NORMALIZE TEXT
// =====================================================

export function normalizeText(
  value: string | null | undefined,
): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// =====================================================
// CREATE DEFAULT CODE
// =====================================================

export function createDefaultCode(
  name: string,
): string {
  return normalizeText(name)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);
}