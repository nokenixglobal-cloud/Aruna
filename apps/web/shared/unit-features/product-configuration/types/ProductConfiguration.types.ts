// ======================================================
// apps/web/shared/unit-features/product-configuration/types/ProductConfiguration.types.ts
// ======================================================

// =====================================================
// MODE
// =====================================================

export type ProductConfigurationMode =
  | "SYSTEM"
  | "TENANT"
  | "UNIT";

// =====================================================
// MASTER PRODUCT CATEGORY
// =====================================================

export type ProductCategory = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order?: number;
};

// =====================================================
// MASTER PRODUCT TYPE
// =====================================================

export type ProductType = {
  id: string;
  product_category_id: string;
  code: string;
  name: string;
  description?: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order?: number;
};

// =====================================================
// CATEGORY CONFIGURATION
//
// Ownership:
// SYSTEM  -> master data
// TENANT  -> tenant_id
// UNIT    -> company_id + unit_uuid
// =====================================================

export type ProductCategoryConfiguration = {
  id: string;
  tenant_id: string | null;
  company_id: string | null;
  unit_uuid: string | null;
  master_product_category_id: string | null;
  is_custom: boolean;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
};

// =====================================================
// TYPE CONFIGURATION
//
// Ownership:
// SYSTEM  -> master data
// TENANT  -> tenant_id
// UNIT    -> company_id + unit_uuid
// =====================================================

export type ProductTypeConfiguration = {
  id: string;
  tenant_id: string | null;
  company_id: string | null;
  unit_uuid: string | null;
  product_category_configuration_id: string;
  master_product_type_id: string | null;
  is_custom: boolean;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
};

// =====================================================
// CATEGORY + TYPES
// =====================================================

export type ProductCategoryConfigurationWithTypes =
  ProductCategoryConfiguration & {
    product_types: ProductTypeConfiguration[];
  };

// =====================================================
// FORM DATA
// =====================================================

export type ProductCategoryFormData = {
  name: string;
  code: string;
  description: string;
  icon: string;
};

export type ProductTypeFormData = {
  name: string;
  code: string;
  description: string;
  icon: string;
};

// =====================================================
// CONFIGURATION FORM DATA
// =====================================================

export type ProductConfigurationFormData = {
  name: string;
  code: string;
  description: string;
  icon: string;
  is_custom: boolean;
  master_product_category_id?: string | null;
  master_product_type_id?: string | null;
};

// =====================================================
// MASTER CATEGORY PAYLOAD
// =====================================================

export type ProductCategoryPayload = {
  code: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// MASTER TYPE PAYLOAD
// =====================================================

export type ProductTypePayload = {
  product_category_id: string;
  code: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// CATEGORY CONFIGURATION PAYLOAD
//
// Valid ownership:
//
// TENANT:
//   tenant_id = value
//   company_id = null
//   unit_uuid = null
//
// UNIT:
//   tenant_id = null
//   company_id = value
//   unit_uuid = value
// =====================================================

export type ProductCategoryConfigurationPayload = {
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
  master_product_category_id?: string | null;
  is_custom?: boolean;
  code: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// TYPE CONFIGURATION PAYLOAD
// =====================================================

export type ProductTypeConfigurationPayload = {
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
  product_category_configuration_id: string;
  master_product_type_id?: string | null;
  is_custom?: boolean;
  code: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// UPDATE CATEGORY CONFIGURATION PAYLOAD
// =====================================================

export type UpdateProductCategoryConfigurationPayload = {
  master_product_category_id?: string | null;
  is_custom?: boolean;
  code?: string;
  name?: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// UPDATE TYPE CONFIGURATION PAYLOAD
// =====================================================

export type UpdateProductTypeConfigurationPayload = {
  product_category_configuration_id?: string;
  master_product_type_id?: string | null;
  is_custom?: boolean;
  code?: string;
  name?: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  sort_order?: number;
};

// =====================================================
// ACTION
// =====================================================

export type ProductConfigurationActionType =
  | "delete"
  | "toggle";

// =====================================================
// COMPONENT PROPS
// =====================================================

export type ProductConfigurationProps = {
  mode?: ProductConfigurationMode;
  tenantId?: string;
  companyId?: string;
  unitId?: string;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
};

// =====================================================
// LEGACY TYPES
// =====================================================
// Dipertahankan sementara agar consumer lama tidak langsung
// error. Tidak digunakan untuk ownership configuration baru.

export type ConfiguredCategory =
  ProductCategoryConfigurationWithTypes;

export type ProductConfigurationData = {
  id?: string;
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
  categories: ProductCategoryConfigurationWithTypes[];
  is_active?: boolean;
};

// =====================================================
// LEGACY PAYLOAD
// =====================================================

export type ProductConfigurationPayload = {
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;
  categories: ProductCategoryConfigurationPayload[];
};