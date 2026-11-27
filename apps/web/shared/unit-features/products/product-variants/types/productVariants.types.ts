//======================================================
// apps/web/shared/unit-features/products/product-variants/types/productVariants.types.ts
//======================================================

/* ======================================================
   VARIANT UNIT
====================================================== */

export interface ProductVariantUnit {
  /**
   * ID satuan tambahan.
   *
   * Bukan satuan dasar variant.
   */
  unit_id?: string;

  /**
   * Konversi terhadap satuan dasar.
   *
   * Contoh:
   * 1 Lusin = 12 PCS
   */
  conversion?: number | string;

  sku?: string;
  barcode?: string;

  /**
   * Harga modal untuk satuan tambahan ini.
   */
  cost_price?: number | string;

  /**
   * Harga jual untuk satuan tambahan ini.
   */
  price?: number | string;

  /**
   * Penanda kompatibilitas data lama.
   *
   * Tidak digunakan untuk menentukan
   * satuan dasar variant.
   */
  is_base?: boolean;
}

/* ======================================================
   VARIANT ATTRIBUTES
====================================================== */

export interface ProductVariantAttributes {
  warna?: string;
  ukuran?: string;
  dimensi?: string;

  [key: string]: string | undefined;
}

/* ======================================================
   PRODUCT VARIANT
====================================================== */

export interface ProductVariant {
  id?: string;

  /* Identity */
  name?: string;
  sku?: string;
  barcode?: string;
  warehouse_id?: string;
  showcase_id?: string;
  /* Base Unit */
  base_unit_id?: string;

  /* Base Unit Pricing */
  cost_price?: number | string;
  price?: number | string;
  discount_price?: number | string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;

  /* Inventory */
  stock?: number | string;
  min_stock?: number | string;
  /* Attributes */
  attributes?: ProductVariantAttributes;

  useConversion?: boolean;

  /* Additional Units / Conversions */
  units?: ProductVariantUnit[];
}
/* ======================================================
   PRODUCT
====================================================== */

export interface Product {
  id?: string;
  name?: string;
  sku?: string;

  price_mode?: string;

  brand_name?: string;
  supplier_name?: string;

  is_active?: boolean;

  variants?: ProductVariant[];

  [key: string]: unknown;
}

/* ======================================================
   PRODUCT VARIANTS PROPS
====================================================== */

export type ProductVariantsMode =
  | "TENANT"
  | "UNIT";

export interface ProductVariantsProps {
  mode: ProductVariantsMode;
  tenantId?: string;
  unitUuid?: string;
  productId: string;
  variantId?: string;
  isPreview?: boolean;
  isCreate?: boolean;
  basePath: string;
  apiEndpoint: string;
}
/* ======================================================
   VARIANT PAYLOAD
====================================================== */

export interface ProductVariantPayload {
  id?: string;
  name?: string;
  sku?: string;
  barcode?: string;
  warehouse_id?: string;
  showcase_id?: string;
  /* Base Unit */
  base_unit_id?: string;

  /* Base Unit Pricing */
  cost_price: number;
  price: number;

  /* Inventory */
  stock: number;
  min_stock: number;
  /* Attributes */
  attributes?: ProductVariantAttributes;

  useConversion?: boolean;

  /* Additional Units / Conversions */
  units?: ProductVariantUnit[];
}

/* ======================================================
   PRODUCT VARIANTS PAYLOAD
====================================================== */

export interface ProductVariantsPayload {
  variants: ProductVariantPayload[];
}

/* ======================================================
   PRODUCT VARIANTS STATE
====================================================== */

export interface ProductVariantsState {
  product: Product | null;
  variants: ProductVariant[];
  loading: boolean;
  saving: boolean;
}

/* ======================================================
   PRODUCT VARIANT STATS
====================================================== */

export interface ProductVariantStats {
  totalVariant: number;
  totalStock: number;
  minPrice: number;
  maxPrice: number;
  completeCount: number;
  incompleteCount: number;
  completion: number;
  multiUnitCount: number;
}

