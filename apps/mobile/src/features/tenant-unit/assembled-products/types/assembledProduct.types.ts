//=======================================================================================
//apps\mobile\src\features\tenant-unit\assembled-products\types\assembledProduct.types.ts
//=======================================================================================
export type AssembledMode = 'TENANT' | 'UNIT';
export type AssembledScope = { mode: AssembledMode; contextUuid: string; entityId: string };
export type AssembledProduct = {
  id: string; name: string; image_url?: string | null; gallery?: Array<string | { url?: string; type?: string }>;
  component_count?: number; cost_estimate?: number | null; is_active?: boolean; is_published?: boolean;
  product_category_name?: string | null; product_type_name?: string | null; brand_name?: string | null;
  product_unit_name?: string | null; product_unit_symbol?: string | null; short_description?: string | null; description?: string | null;
  production_type?: string | null; product_category_id?: string | null; product_type_id?: string | null; brand_id?: string | null; product_unit_id?: string | null;
  materials?: MaterialDraft[]; components?: MaterialDraft[]; costing?: Costing;
};
export type AssembledOption = { id: string; name: string; symbol?: string | null; categoryId?: string | null; price?: number; unitName?: string };
export type MaterialDraft = { product_id: string; variant_id?: string; product_name: string; variant_name?: string; quantity: string; cost_per_unit: string; unit_name: string };
export type Costing = { overhead_value?: number; overhead_type?: 'amount' | 'percent'; labor_value?: number; labor_type?: 'amount' | 'percent'; profit_value?: number; profit_type?: 'amount' | 'percent'; total_cost?: number; margin_percent?: number; estimated_price?: number };
export type AssembledMasters = { categories: AssembledOption[]; types: AssembledOption[]; brands: AssembledOption[]; units: AssembledOption[]; materials: AssembledOption[] };
export type AssembledMedia = { uri: string; name: string; mimeType?: string | null; size?: number | null; kind?: 'image' | 'document'; remote?: boolean };
