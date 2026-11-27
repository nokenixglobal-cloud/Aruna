// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\utils\product-recommendation.utils.ts
// ======================================================

import type {
  ProductRecommendation,
} from "../types/ProductRecommendation.types";

// =====================================================
// RESPONSE NORMALIZER
// =====================================================

export const normalizeItems = (
  result: unknown,
): ProductRecommendation[] => {
  if (Array.isArray(result)) {
    return result as ProductRecommendation[];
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
      return data as ProductRecommendation[];
    }
  }

  return [];
};

// =====================================================
// MAP RECOMMENDATION
// =====================================================

export const mapItems = (
  items: ProductRecommendation[],
): ProductRecommendation[] => {
  return items.map((item) => ({
    ...item,
    name: item.name ?? "",
    code: item.code ?? "",
    recommendation_type:
      item.recommendation_type ?? "SIMILAR",
    item_limit: item.item_limit ?? 8,
    sort_order: item.sort_order ?? 0,
    is_active: item.is_active ?? true,
    config: item.config ?? {},
    items: item.items ?? [],
  }));
};