// ======================================================
// apps/web/shared/unit-features/product-units/types/ProductUnits.types.ts
// ======================================================

export type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
  description?: string | null;
  is_active?: boolean;
  scope?: "system" | "tenant" | "unit";
  tenant_id?: string | null;
  unit_uuid?: string | null;
  master_product_unit_id?: string | null;
};

export type ProductUnitsMode =
  | "SYSTEM"
  | "TENANT"
  | "UNIT";

export type ProductUnitsProps = {
  mode?: ProductUnitsMode;
  tenantId?: string;
  unitUuid?: string;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
};

export type ProductUnitActionType =
  | "delete"
  | "toggle";

export type ProductUnitFormData = {
  nama: string;
  simbol: string;
  description: string;
};