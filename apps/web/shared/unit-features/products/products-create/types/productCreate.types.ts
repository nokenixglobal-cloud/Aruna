// ===================================================
// apps/web/shared/unit-features/products/products-create/types/productCreate.types.ts
// ===================================================

import type { LucideIcon } from "lucide-react";

export type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
};

export type Category = {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  icon?: string | null;
};

export type ProductType = {
  id: string;
  name: string;
  product_category_configuration_id: string;
  code?: string | null;
  description?: string | null;
  icon?: string | null;
};

export type Brand = {
  id: string;
  name: string;
  kode?: string | null;
  description?: string | null;
  master_brand_id?: string | null;
};

export type SelectOption = {
  value: string;
  label: string;
  icon?: LucideIcon;
};

export type ProductMultiUnitRow = {
  temp_id: string;
  unit_id: string;
  conversion: number | string;
  barcode: string;
  cost_price: number | string;
  price: number | string;
  is_base: boolean;
};

export type Supplier = {
  supplier_uuid: string;
  name: string;
  type?: string;
  phone?: string;
  address?: string;
};

export type ProductCondition =
  | "baru"
  | "bekas"
  | "rekondisi";

export type ProductMode =
  | "simple"
  | "variant";

export type ProductCreateForm = {
  categoryId: string;
  productTypeId: string;

  name: string;
  brand: string;
  condition: ProductCondition;

  sku: string;
  barcode: string;

  baseUnit?: string;
  weight: number | string;

  multiUnits: ProductMultiUnitRow[];

  useVariant: boolean;
  useMultiUnit: boolean;
  useFlashSale: boolean;

  costPrice: number | string;
  price: number | string;
  discount: number | string;
  discountPrice: number | string;
  discountStartAt: string;
  discountEndAt: string;

  stock: number | string;
  minStock: number | string;

  warehouseId?: string;
  showcaseId?: string;
  supplierId: string | null;

  /**
   * Gallery hanya menyimpan file gambar.
   * Video dipisahkan karena database menggunakan
   * field video_url secara terpisah.
   */
  gallery: File[];

  /**
   * File video baru yang dipilih dari picker.
   * Nantinya di-upload dan URL hasil upload
   * disimpan ke payload.video_url.
   */
  video: File | null;

  shortDescription: string;
  description: string;

  /**
   * UI state saat proses create product.
   * Dipertahankan dari behavior original.
   */
  loading: boolean;
};

export type ProductCreateProgress = {
  completed: number;
  total: number;
  percentage: number;
};

export type ProductUnitPayload = {
  unit_id: string;
  conversion: number;
  barcode: string | null;
  cost_price: number;
  price: number;
  is_base: boolean;
};

export type ProductsMode =
  | "TENANT"
  | "UNIT";

export type ProductCreatePayload = {
  product_type_id: string;
  product_category_id: string | null;

  name: string;
  brand_id: string | null;

  base_unit_id: string | null;
  /** Berat satuan dasar dalam kilogram. */
  weight: number | null;

  sku: string | null;
  barcode: string | null;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  condition: ProductCondition;

  use_variant: boolean;
  price_mode: "VARIANT" | "SINGLE";

  cost_price: number | null;
  price: number | null;
  discount: number;
  discount_price: number | null;
  discount_type: "none" | "amount";
  discount_start_at: string | null;
  discount_end_at: string | null;

  stock: number;
  opening_stock: number;
  min_stock: number;

  warehouse_id: string | null;
  showcase_id: string | null;
  supplier_uuid: string | null;

  short_description: string | null;
  description: string | null;

  video_url: string | null;

  units: ProductUnitPayload[];
};

export type ProductCreateResponse = {
  id: string;
  data?: {
    id: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type ProductCreateProps = {
  mode: ProductsMode;
  tenantId?: string;
  unitUuid?: string;
  basePath: string;
  apiEndpoint: string;
};

export type ProductCreateMasterData = {
  productUnits: ProductUnit[];
  categoriesMaster: Category[];
  typesMaster: ProductType[];
  brands: Brand[];
  warehouseOptions: SelectOption[];
  showcaseOptions: SelectOption[];
  suppliers: Supplier[];
};

export type ProductCreateMasterLoading = {
  categories: boolean;
  types: boolean;
  units: boolean;
  brands: boolean;
  warehouses: boolean;
  showcases: boolean;
  suppliers: boolean;
};

