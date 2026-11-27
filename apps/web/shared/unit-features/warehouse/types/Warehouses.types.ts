//==================================================================

// apps\web\shared\unit-features\warehouse\types\Warehouses.types.ts

//==================================================================

export type WarehouseMode =
  | "TENANT"
  | "UNIT";

export type Warehouse = {
  id: string;

  // Ownership

  tenant_id?: string | null;

  unit_uuid?: string | null;

  kode?: string;

  nama: string;

  description?: string;

  kapasitas?: string;

  product_unit_id?: string | null;

  suhu?: string;

  alamat: string;

  is_active?: boolean;
};

export type WarehouseUnitsOption = {
  value: string;

  label: string;
};

export type WarehouseFormData = {
  // Ownership

  tenant_id?: string | null;

  unit_uuid?: string | null;

  kode: string;

  nama: string;

  description: string;

  kapasitas: string;

  suhu: string;

  productUnitId: string;

  alamat: string;

  isActive: boolean;
};

export type WarehouseActionType =
  | "delete";

export type WarehousesProps = {
  mode: WarehouseMode;

  showHeader?: boolean;

  entityLabel: string;

  entityId: string;

  fetchUrl: string;

  saveUrl: string;

  backUrl?: string;

  itemLabel?: string;
};

