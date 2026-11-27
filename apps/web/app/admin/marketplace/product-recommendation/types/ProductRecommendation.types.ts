// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\types\ProductRecommendation.types.ts
// ======================================================

export type ProductRecommendationType =
  | "SIMILAR"
  | "BEST_SELLING"
  | "POPULAR"
  | "NEWEST"
  | "PROMO"
  | "ADMIN_PICK";

export type ProductRecommendationSource =
  | "PRODUCT"
  | "ASSEMBLED";

export type ProductRecommendationItem = {
  id: string;
  recommendation_setting_id: string;
  product_id: string;
  product_source: ProductRecommendationSource;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProductRecommendation = {
  id: string;
  name: string;
  code: string;
  recommendation_type: ProductRecommendationType;
  item_limit: number;
  sort_order: number;
  is_active: boolean;
  config: Record<string, unknown>;
  items?: ProductRecommendationItem[];
  created_at?: string;
  updated_at?: string;
};

export type ProductRecommendationFormData = {
  name: string;
  code: string;
  recommendation_type: ProductRecommendationType;
  item_limit: number;
  sort_order: number;
  is_active: boolean;
  config: Record<string, unknown>;
};

export type ProductRecommendationActionType =
  | "delete"
  | "toggle";
