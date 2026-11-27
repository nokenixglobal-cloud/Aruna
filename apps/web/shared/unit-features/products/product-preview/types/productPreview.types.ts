//=====================================================================================
// apps/web/shared/unit-features/products/product-preview/types/productPreview.types.ts
//=====================================================================================

import type {
  ProductCreateForm,
} from "../../products-create/types/productCreate.types";

/**
 * Mode preview produk.
 *
 * TENANT -> produk berdasarkan tenant
 * UNIT   -> produk berdasarkan unit
 */
export type ProductPreviewMode =
  | "TENANT"
  | "UNIT";

/**
 * Props komponen preview produk.
 */
export type ProductPreviewProps = {
  mode: ProductPreviewMode;

  tenantId?: string;
  unitUuid?: string;

  productId: string;

  basePath: string;
  apiEndpoint: string;
};

/**
 * Data variant produk.
 */
export type ProductPreviewVariant = {
  id: string;

  name?: string;
  sku?: string;
  barcode?: string;

  price?: string | number;
  costPrice?: string | number;
  discount?: string | number;

  stock?: string | number;
  minStock?: string | number;

  imageUrl?: string | null;

  options?: Record<
    string,
    string | number | null
  >;

  [key: string]: unknown;
};

/**
 * Data unit produk.
 */
export type ProductPreviewUnit = {
  id: string;

  unitId?: string;
  name?: string;

  conversion?: string | number;

  sku?: string;
  barcode?: string;

  costPrice?: string | number;
  price?: string | number;
  discount?: string | number;

  stock?: string | number;

  isBase?: boolean;
  is_base?: boolean;

  [key: string]: unknown;
};

/**
 * Data preview produk.
 */
export type ProductPreviewData = {
  id: string;

  form: ProductCreateForm;

  /**
   * Gallery produk yang sudah tersimpan.
   */
  existingGallery: string[];

  /**
   * URL video produk yang sudah tersimpan.
   */
  existingVideoUrl?: string | null;

  /**
   * Semua variant produk.
   */
  variants: ProductPreviewVariant[];

  /**
   * Semua unit produk dari API.
   */
  units: ProductPreviewUnit[];

  /**
   * Object category dari API jika tersedia.
   */
  category?: Record<string, unknown> | null;

  /**
   * Object product type dari API jika tersedia.
   */
  productType?: Record<string, unknown> | null;

  /**
   * Object supplier dari API jika tersedia.
   */
  supplier?: Record<string, unknown> | null;

  /**
   * Object warehouse dari API jika tersedia.
   */
  warehouse?: Record<string, unknown> | null;

  /**
   * Object showcase dari API jika tersedia.
   */
  showcase?: Record<string, unknown> | null;

  /**
   * Raw product detail dari API.
   */
  rawProduct?: Record<string, unknown>;
};

export type ProductPreviewLoading = boolean;

export type ProductPreviewState = {
  product: ProductPreviewData | null;

  loading: ProductPreviewLoading;

  error: string | null;
};

