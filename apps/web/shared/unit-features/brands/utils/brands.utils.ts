// ======================================================
// apps/web/shared/unit-features/brands/utils/brands.utils.ts
// ======================================================

import type {
  Brand,
} from "../types/Brands.types";

// =====================================================
// RESPONSE NORMALIZER
// =====================================================

export const normalizeItems = (
  result: unknown,
): Brand[] => {
  if (Array.isArray(result)) {
    return result as Brand[];
  }

  if (
    result &&
    typeof result === "object" &&
    "data" in result
  ) {
    const data =
      (
        result as {
          data?: unknown;
        }
      ).data;

    if (Array.isArray(data)) {
      return data as Brand[];
    }
  }

  return [];
};

// =====================================================
// MAP BRAND
// =====================================================

export const mapItems = (
  items: Brand[],
): Brand[] => {
  return items.map((item) => ({
    ...item,
    name: item.name ?? "",
    kode: item.kode ?? null,
    description: item.description ?? null,
    is_active: item.is_active ?? true,
    master_brand_id: item.master_brand_id ?? null,
  }));
};