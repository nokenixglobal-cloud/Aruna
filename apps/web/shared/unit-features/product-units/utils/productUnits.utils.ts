// ======================================================
// apps/web/shared/unit-features/product-units/utils/productUnits.utils.ts
// ======================================================

import type {
  ProductUnit,
} from "../types/ProductUnits.types";

// =====================================================
// RESPONSE NORMALIZER
// =====================================================

export const normalizeItems = (
  result: unknown,
): ProductUnit[] => {
  if (Array.isArray(result)) {
    return result as ProductUnit[];
  }

  if (
    result &&
    typeof result === "object" &&
    "data" in result
  ) {
    const data =
      (result as {
        data?: unknown;
      }).data;

    if (Array.isArray(data)) {
      return data as ProductUnit[];
    }
  }

  return [];
};

// =====================================================
// MAP PRODUCT UNIT
// =====================================================

export const mapItems = (
  items: ProductUnit[],
): ProductUnit[] => {
  return items.map((item) => ({
    ...item,

    name:
      item.name ??
      "",

    symbol:
      item.symbol ??
      null,

    description:
      item.description ??
      null,

    is_active:
      item.is_active ??
      true,

    master_product_unit_id:
      item.master_product_unit_id ??
      null,
  }));
};