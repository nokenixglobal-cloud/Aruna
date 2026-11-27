//==================================================================
// apps\web\shared\unit-features\showcase\types\Showcases.types.ts
//==================================================================

export type ShowcaseMode =
  | "TENANT"
  | "UNIT";

export type Showcase = {
  id: string;

  // Ownership
  tenant_id?: string | null;
  unit_uuid?: string | null;

  warehouse_id: string;

  nama: string;
  description?: string;

  sort_order?: number;
  is_active?: boolean;
};

export type ShowcaseWarehouseOption = {
  value: string;
  label: string;
};

export type ShowcaseFormData = {
  // Ownership
  tenant_id?: string | null;
  unit_uuid?: string | null;

  warehouseId: string;
  nama: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

export type ShowcaseActionType =
  | "delete";

export type ShowcasesProps = {
  mode: ShowcaseMode;
  showHeader?: boolean;
  entityLabel: string;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
  backUrl?: string;
  itemLabel?: string;
};