// ===================================================
// apps/web/shared/unit-features/products/products-edit/types/productEdit.types.ts
// ===================================================

import type {
  ProductCreateForm,
  ProductMultiUnitRow,
  ProductCondition,
  ProductUnitPayload,
  ProductsMode,
} from "../../products-create/types/productCreate.types";

/**
 * Form edit menggunakan struktur form yang sama
 * dengan Create agar seluruh UI product-form
 * dapat digunakan kembali.
 *
 * ProductCreateForm sudah memiliki:
 * - gallery: File[]
 * - video: File | null
 */
export type ProductEditForm =
  ProductCreateForm & {
    /**
     * URL video yang sudah tersimpan.
     * Digunakan ketika belum memilih video baru.
     */
    existingVideoUrl?: string | null;

    /**
     * URL video yang akan dikirim ke payload.
     */
    video_url?: string | null;
  };

/**
 * Alias untuk row multi-unit agar Edit tetap
 * kompatibel dengan shared product-form.
 */
export type ProductEditMultiUnitRow =
  ProductMultiUnitRow;

/**
 * Product detail yang diterima dari API.
 */
export type ProductEditData = {
  id: string;

  categoryId: string;
  productTypeId: string;

  name: string;
  brand: string;
  condition: ProductCondition;

  sku: string;
  barcode: string;

  baseUnit?: string;

  multiUnits: ProductEditMultiUnitRow[];

  useVariant: boolean;
  useMultiUnit: boolean;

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

  gallery: File[];

  /**
   * Video baru yang dipilih user.
   */
  video: File | null;

  /**
   * Video lama dari database.
   */
  existingVideoUrl?: string | null;

  shortDescription: string;
  description: string;

  [key: string]: unknown;
};

/**
 * Payload update product.
 *
 * TENANT:
 *   tenant_id diisi
 *   unit_uuid = null
 *
 * UNIT:
 *   tenant_id = null
 *   unit_uuid diisi
 *
 * video_url mempertahankan URL video lama
 * jika user tidak memilih video baru.
 *
 * File video tidak dikirim melalui payload JSON.
 * File di-upload melalui endpoint product-video.
 */
export type ProductEditPayload = {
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

/**
 * Response GET detail product.
 */
export type ProductEditResponse = {
  id: string;

  data?: {
    id: string;
    [key: string]: unknown;
  };

  [key: string]: unknown;
};

/**
 * Props utama ProductsEdit.
 *
 * TENANT:
 *   mode = TENANT
 *   tenantId wajib
 *
 * UNIT:
 *   mode = UNIT
 *   unitUuid wajib
 */
export type ProductEditProps = {
  mode: ProductsMode;
  tenantId?: string;
  unitUuid?: string;
  productId: string;
  basePath: string;
  apiEndpoint: string;
};

/**
 * State loading untuk proses Edit.
 */
export type ProductEditLoadingState = {
  product: boolean;
  submitting: boolean;
  uploading: boolean;
};

/**
 * State error Edit.
 */
export type ProductEditErrorState = {
  product: string | null;
  submit: string | null;
};

/**
 * Result validasi Edit.
 */
export type ProductEditValidationResult =
  | {
      valid: true;
    }
  | {
      valid: false;
      message: string;
    };
