// ===================================================
// apps/web/shared/unit-features/products/products-edit/utils/productEditPayload.ts
// ===================================================

import type {
  ProductEditForm,
  ProductEditPayload,
} from "../types/productEdit.types";

import {
  toProductNumber,
  toProductNumberOrZero,
} from "../../products-create/utils/productNumber";
import { toPromoBoundaryIso } from "../../product-form/productPromoDates";

/**
 * Build base unit payload.
 */
function buildBaseUnitPayload(
  form: ProductEditForm,
) {
  if (!form.baseUnit) {
    return null;
  }

  return {
    unit_id: form.baseUnit,
    conversion: 1,
    barcode:
      form.barcode || null,
    cost_price:
      toProductNumberOrZero(
        form.costPrice,
      ),
    price:
      toProductNumberOrZero(
        form.price,
      ),
    is_base: true,
  };
}

/**
 * Build alternative multi-unit payload.
 */
function buildAlternativeUnitsPayload(
  form: ProductEditForm,
) {
  if (
    form.useVariant ||
    !form.useMultiUnit
  ) {
    return [];
  }

  return form.multiUnits
    .filter(
      (row) => !row.is_base,
    )
    .filter(
      (row) => row.unit_id,
    )
    .map((row) => ({
      unit_id: row.unit_id,

      conversion:
        toProductNumber(
          row.conversion,
        ) || 0,

      barcode:
        row.barcode || null,

      cost_price:
        toProductNumberOrZero(
          row.cost_price,
        ),

      price:
        toProductNumberOrZero(
          row.price,
        ),

      is_base: false,
    }));
}

/**
 * Build complete product units.
 *
 * Rules:
 * - Variant → no units
 * - Simple → base unit
 * - Multi-unit → base + alternative units
 */
function buildProductUnitsPayload(
  form: ProductEditForm,
) {
  if (form.useVariant) {
    return [];
  }

  const baseUnit =
    buildBaseUnitPayload(form);

  if (!baseUnit) {
    return [];
  }

  if (!form.useMultiUnit) {
    return [baseUnit];
  }

  return [
    baseUnit,
    ...buildAlternativeUnitsPayload(
      form,
    ),
  ];
}

/**
 * Build payload untuk update product.
 *
 * Scope:
 * - TENANT → tenant_id diisi, unit_uuid null
 * - UNIT   → unit_uuid diisi, tenant_id null
 *
 * Catatan:
 * - video (File) tidak dikirim dalam JSON.
 * - Video baru di-upload melalui endpoint
 *   /upload/product-video setelah product di-update.
 * - video_url mempertahankan URL video lama
 *   jika tidak ada video baru.
 */
export function buildProductEditPayload(
  form: ProductEditForm,
  scope: {
    mode: "TENANT" | "UNIT";
    tenantId?: string;
    unitUuid?: string;
  },
): ProductEditPayload {
  const isVariant =
    form.useVariant;
  const discountPrice = toProductNumber(form.discountPrice);
  const hasFlashSale = !isVariant && form.useFlashSale && discountPrice !== null && discountPrice > 0 && Boolean(form.discountStartAt && form.discountEndAt);

  const price =
    !isVariant
      ? toProductNumber(
          form.price,
        )
      : null;

  const costPrice =
    !isVariant
      ? toProductNumber(
          form.costPrice,
        )
      : null;

  const stock =
    !isVariant
      ? toProductNumberOrZero(
          form.stock,
        )
      : 0;

  const tenantId =
    scope.mode === "TENANT"
      ? scope.tenantId ??
        null
      : null;

  const unitUuid =
    scope.mode === "UNIT"
      ? scope.unitUuid ??
        null
      : null;

  return {
    product_type_id:
      form.productTypeId,

    product_category_id:
      form.categoryId || null,

    name:
      form.name.trim(),

    brand_id:
      form.brand || null,

    base_unit_id:
      form.baseUnit || null,

    weight:
      toProductNumber(form.weight),

    sku:
      form.sku || null,

    barcode:
      form.barcode || null,

    tenant_id:
      tenantId,

    unit_uuid:
      unitUuid,

    condition:
      form.condition,

    use_variant:
      isVariant,

    price_mode:
      isVariant
        ? "VARIANT"
        : "SINGLE",

    cost_price:
      costPrice,

    price:
      price,

    discount:
      !isVariant
        ? toProductNumberOrZero(
            form.discount,
          )
        : 0,

    discount_price:
      hasFlashSale ? discountPrice : null,

    discount_type:
      hasFlashSale ? "amount" : "none",

    discount_start_at:
      hasFlashSale ? toPromoBoundaryIso(form.discountStartAt) : null,

    discount_end_at:
      hasFlashSale ? toPromoBoundaryIso(form.discountEndAt, true) : null,

    stock,

    opening_stock:
      stock,

    min_stock:
      !isVariant
        ? toProductNumberOrZero(
            form.minStock,
          )
        : 0,

    warehouse_id:
      form.warehouseId || null,

    showcase_id:
      form.showcaseId || null,

    supplier_uuid:
      form.supplierId || null,

    short_description:
      form.shortDescription.trim() ||
      null,

    description:
      form.description.trim() ||
      null,

    /**
     * Pertahankan video URL yang sudah ada.
     *
     * Jika ada video baru, proses upload akan
     * mengganti video_url melalui endpoint
     * upload/product-video.
     */
    video_url:
      form.video_url ??
      form.existingVideoUrl ??
      null,

    units:
      buildProductUnitsPayload(
        form,
      ),
  };
}

