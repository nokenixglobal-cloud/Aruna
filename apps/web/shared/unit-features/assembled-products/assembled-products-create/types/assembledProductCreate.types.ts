//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-create\types\assembledProductCreate.types.ts
//===============================================================================

/* ============================================================
   CREATE MODE
============================================================ */

export type AssembledProductCreateMode =
  | "TENANT"
  | "UNIT";

/* ============================================================
   CREATE CONTEXT
============================================================ */

export type AssembledProductCreateContext = {
  mode: AssembledProductCreateMode;
  entityId: string;
  companyId?: string;
};

/* ============================================================
   MASTER
============================================================ */

export type Category = {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  icon?: string | null;
};

export type ProductType = {
  id: string;
  name: string;
  product_category_configuration_id: string;
  code?: string | null;
  description?: string | null;
  icon?: string | null;
};

export type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
};

/* ============================================================
   MATERIAL
============================================================ */

export type MaterialRow = {
  id: string;
  stock_id?: string | null;
  product_id?: string | null;
  variant_id?: string | null;
  selected_unit_id?: string | null;
  unit_name: string | null;
  unit_price: number;
  coefficient: number;
};

/* ============================================================
   COST
============================================================ */

export type CostType =
  | "amount"
  | "percent";

/* ============================================================
   CREATE MATERIAL PAYLOAD
============================================================ */

export type CreateAssembledProductMaterial = {
  product_id: string;
  variant_id?: string;
  quantity: number;
  cost_per_unit: number;
  unit_name?: string | null;
};

/* ============================================================
   CREATE COSTING PAYLOAD
============================================================ */

export type CreateAssembledProductCosting = {
  overhead_value?: number;
  overhead_type?: CostType;

  labor_value?: number;
  labor_type?: CostType;

  profit_value?: number;
  profit_type?: CostType;

  total_cost: number;
  margin_percent: number;
  estimated_price: number;
};

/* ============================================================
   CREATE PAYLOAD
============================================================ */

export type CreateAssembledProductPayload = {
  product_category_id: string | null;
  product_type_id: string;
  brand_id?: string | null;
  name: string;
  production_type: string;
  product_unit_id: string | null;

  tenant_id?: string | null;
  unit_uuid?: string | null;

  short_description: string | null;
  description: string | null;

  materials?: CreateAssembledProductMaterial[];

  costing?: CreateAssembledProductCosting;
};

/* ============================================================
   CREATE PROPS
============================================================ */

export type AssembledProductCreateProps = {
  mode?: AssembledProductCreateMode;
  entityId?: string;
  companyId?: string;
  showBackButton?: boolean;
  onBack?: () => void;
};
