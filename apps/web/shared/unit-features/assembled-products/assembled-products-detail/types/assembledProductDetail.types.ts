//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\types\assembledProductDetail.types.ts
//===============================================================================

/* ============================================================
   DETAIL MODE
============================================================ */

export type AssembledProductDetailMode =
  | "TENANT"
  | "UNIT";

/* ============================================================
   DETAIL CONTEXT
============================================================ */

export type AssembledProductDetailContext = {
  mode: AssembledProductDetailMode;
  entityId: string;
  companyId?: string;
};

/* ============================================================
   PRODUCT
============================================================ */

export type AssembledProductDetail = {
  total_weight_kg?: number | null;
  weight_complete?: boolean;
  id: string;

  /* ==========================================================
     OWNERSHIP
  ========================================================== */

  tenant_id?: string | null;
  unit_uuid?: string | null;

  /* ==========================================================
     BASIC PRODUCT
  ========================================================== */

  name: string;

  product_category_id?: string | null;
  product_category_name?: string | null;

  brand_id?: string | null;
  brand_name?: string | null;

  product_type_id?: string | null;
  product_type_name?: string | null;

  production_type?: string | null;

  product_unit_id?: string | null;
  product_unit_name?: string | null;
  product_unit_symbol?: string | null;

  /* ==========================================================
     DESCRIPTION
  ========================================================== */

  short_description?: string | null;
  description?: string | null;

  /* ==========================================================
     STATUS
  ========================================================== */

  is_active?: boolean;

  /* ==========================================================
     MEDIA
  ========================================================== */

  image_url?: string | null;
  gallery?: AssembledProductMedia[];

  /* ==========================================================
     COMPONENT
  ========================================================== */

  components?: AssembledProductComponent[];

  component_count: number;

  /* ==========================================================
     COSTING
  ========================================================== */

  costing?: AssembledProductCosting;

  cost_estimate?: number | null;

  created_at?: string | null;
  updated_at?: string | null;
};

/* ============================================================
   MEDIA
============================================================ */

export type AssembledProductMedia = {
  id?: string;

  url: string;

  type?:
    | "image"
    | "video";

  name?: string | null;
};

/* ============================================================
   COMPONENT
============================================================ */

export type AssembledProductComponent = {
  id: string;
  product_id?: string | null;
  variant_id?: string | null;
  product_name?: string | null;
  variant_name?: string | null;
  quantity: number;
	unit_id?: string | null;
  cost_per_unit: number;
  total_cost: number;
  unit_name?: string | null;
};

/* ============================================================
   COSTING
============================================================ */

export type AssembledProductCosting = {
  overhead_value?: number | null;
  overhead_type?: CostType | null;

  labor_value?: number | null;
  labor_type?: CostType | null;

  profit_value?: number | null;
  profit_type?: CostType | null;

  total_cost: number;

  margin_percent: number;

  estimated_price: number;
};

/* ============================================================
   COST TYPE
============================================================ */

export type CostType =
  | "amount"
  | "percent";

/* ============================================================
   DETAIL STATE
============================================================ */

export type AssembledProductDetailState = {
  item: AssembledProductDetail | null;

  loading: boolean;

  error: string | null;
};

/* ============================================================
   DETAIL PROPS
============================================================ */

export type AssembledProductDetailProps = {
  mode?: AssembledProductDetailMode;

  entityId?: string;

  productId: string;

  companyId?: string;

  basePath?: string;

  apiEndpoint?: string;

  showBackButton?: boolean;

  onBack?: () => void;

  onEdit?: (
    product: AssembledProductDetail,
  ) => void;
};
