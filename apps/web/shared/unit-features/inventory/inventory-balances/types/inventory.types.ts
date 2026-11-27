//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\types\inventory.types.ts
//===================================================================

export type InventoryMode = "TENANT" | "UNIT";

export type InventoryRange = "7d" | "30d" | "90d";

export type InventoryScope = {
  mode: InventoryMode;
  tenantId?: string;
  unitUuid?: string;
};

export type InventoryWarehouse = {
  id: string;
  name: string;
};

export type InventorySummary = {
  totalProduct: number;
  totalVariant: number;
  lowStock: number;
  stockIn: number;
  stockOut: number;
  inventoryValue: number;
};

export type InventoryCriticalItem = {
  id: string;
  productId: string;
  variantId?: string | null;
  name: string;
  stock: number;
  minStock: number;
  warehouseId?: string | null;
  warehouseName?: string | null;
};

export type InventoryActivityType =
  | "in"
  | "out"
  | "adjustment"
  | "opname"
  | "import";

export type InventoryActivity = {
  id: string;
  text: string;
  time: string;
  type: InventoryActivityType;
  quantity?: number;
};

export type InventoryMovementPoint = {
  label: string;
  stockIn: number;
  stockOut: number;
};

export type InventoryTopProduct = {
  id: string;
  name: string;
  quantity: number;
  movement: number;
};

export type InventoryIntelligence = {
  fastMoving: string[];
  slowMoving: string[];
};

export type InventoryBalancesData = {
  summary: InventorySummary;
  warehouses: InventoryWarehouse[];
  criticalItems: InventoryCriticalItem[];
  activities: InventoryActivity[];
  movement: InventoryMovementPoint[];
  topProducts: InventoryTopProduct[];
  intelligence: InventoryIntelligence;
};

export type InventoryBalancesProps = InventoryScope & {
  apiEndpoint: string;
  onSuccess?: () => void;
};

export type InventoryBalancesFilters = {
  range: InventoryRange;
  warehouseId: string;
};

