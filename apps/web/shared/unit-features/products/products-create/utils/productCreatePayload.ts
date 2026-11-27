// ===================================================
// apps/web/shared/unit-features/products/products-create/utils/productCreatePayload.ts
// ===================================================

import type {
  ProductCreateForm,
  ProductCreatePayload,
  ProductUnitPayload,
} from "../types/productCreate.types";

import {
  toProductNumber,
  toProductNumberOrZero,
} from "./productNumber";
import { toPromoBoundaryIso } from "../../product-form/productPromoDates";

/**
 * Build the base unit payload.
 *
 * The base unit always uses conversion = 1.
 */
function buildBaseUnitPayload(
  form: ProductCreateForm
): ProductUnitPayload | null {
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
        form.costPrice
      ),

    price:
      toProductNumberOrZero(
        form.price
      ),

    is_base: true,
  };
}

/**
 * Build alternative multi-unit payloads.
 *
 * Base row is intentionally excluded because the base unit
 * is generated separately by buildBaseUnitPayload().
 */
function buildAlternativeUnitsPayload(
  form: ProductCreateForm
): ProductUnitPayload[] {
  if (
    form.useVariant ||
    !form.useMultiUnit
  ) {
    return [];
  }

  return form.multiUnits
    .filter(
      (row) => !row.is_base
    )
    .map((row) => ({
      unit_id:
        row.unit_id,

      conversion:
        toProductNumber(
          row.conversion
        ) || 1,

      barcode:
        row.barcode || null,

      cost_price:
        toProductNumberOrZero(
          row.cost_price
        ),

      price:
        toProductNumberOrZero(
          row.price
        ),

      is_base: false,
    }));
}

/**
 * Build product units payload.
 *
 * Rules:
 * - Variant product → no units
 * - Simple product → always includes base unit
 * - Multi-unit enabled → append alternative units
 */
function buildProductUnitsPayload(
  form: ProductCreateForm
): ProductUnitPayload[] {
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
      form
    ),
  ];
}

/**
 * Build the final payload sent to the create-product API.
 *
 * Media flow:
 * - form.gallery contains image Files
 * - form.video contains the video File
 * - video File is NOT sent directly in this JSON payload
 * - video_url is filled after the video upload succeeds
 */
export function buildProductCreatePayload(
  form: ProductCreateForm,
  unitId: string
): ProductCreatePayload {
  const isVariant =
    form.useVariant;
  const discountPrice = toProductNumber(form.discountPrice);
  const hasFlashSale = !isVariant && form.useFlashSale && discountPrice !== null && discountPrice > 0 && Boolean(form.discountStartAt && form.discountEndAt);

  return {
    product_type_id: form.productTypeId,
    product_category_id: form.categoryId || null,
    name: form.name,
    brand_id: form.brand || null,
    base_unit_id: form.baseUnit || null,
    weight: toProductNumber(form.weight),
    /*
     * SKU berada di level PRODUCT,
     * bukan di setiap unit.
     */
    sku: form.sku || null,
    barcode: form.barcode || null,
    unit_uuid: unitId,
    condition: form.condition,
    use_variant: isVariant,
    price_mode: 
      isVariant
        ? "VARIANT"
        : "SINGLE",

    cost_price:
      !isVariant
        ? toProductNumber(
            form.costPrice
          )
        : null,

    price:
      !isVariant
        ? toProductNumber(
            form.price
          )
        : null,

    discount:
      !isVariant
        ? toProductNumberOrZero(
            form.discount
          )
        : 0,

    discount_price: hasFlashSale ? discountPrice : null,
    discount_type: hasFlashSale ? "amount" : "none",
    discount_start_at: hasFlashSale ? toPromoBoundaryIso(form.discountStartAt) : null,
    discount_end_at: hasFlashSale ? toPromoBoundaryIso(form.discountEndAt, true) : null,

    stock:
      !isVariant
        ? toProductNumberOrZero(
            form.stock
          )
        : 0,

    opening_stock:
      !isVariant
        ? toProductNumberOrZero(
            form.stock
          )
        : 0,

    min_stock:
      !isVariant
        ? toProductNumberOrZero(
            form.minStock
          )
        : 0,

    warehouse_id: form.warehouseId || null,
    showcase_id: form.showcaseId || null,
    supplier_uuid: form.supplierId || null,
    short_description: form.shortDescription || null,
    description: form.description || null,

    /**
     * Video belum mempunyai URL pada tahap ini.
     *
     * File video ada di form.video dan akan diproses
     * oleh service upload setelah product berhasil dibuat.
     */
    video_url:
      null,

    units:
      buildProductUnitsPayload(
        form
      ),
  };
}
