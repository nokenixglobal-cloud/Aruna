//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\types\assembledProductsMaster.types.ts
//===============================================================================

export type AssembledProductMode =
  | "TENANT"
  | "UNIT";

export type AssembledProduct = {
  total_weight_kg?: number | null;
  weight_complete?: boolean;
  id: string;

  // ============================================================
  // OWNERSHIP
  // ============================================================

  tenant_id?: string | null;

  unit_uuid?: string | null;

  // ============================================================
  // PRODUCT
  // ============================================================

  name: string;
  is_published?: boolean;
  is_active?: boolean;

  image_url?: string | null;

  component_count: number;

  cost_estimate?: number | null;
};

export type AssembledProductStatus =
  | ""
  | "aktif"
  | "nonaktif"
  | "draft";

export type AssembledProductFilters = {
  search: string;

  status: AssembledProductStatus;

  onlyIncomplete: boolean;
};

export type AssembledProductSummary = {
  total: number;

  active: number;

  inactive: number;

  draft: number;

  totalComponents: number;
};

export type AssembledProductsMasterState = {
  items: AssembledProduct[];

  loading: boolean;

  error: string | null;
};

export type AssembledProductMasterProps = {
  mode: AssembledProductMode;

  entityId: string;

  basePath: string;

  apiEndpoint: string;
};
