//=======================================================================
//apps\mobile\src\features\tenant-unit\inventory\types\inventory.types.ts
//=======================================================================
export type InventoryMode = 'TENANT' | 'UNIT';
export type InventoryArea = 'stock-in' | 'stock-out' | 'stock-history';
export type InventoryWarehouse = { id: string; name: string };
export type InventoryProductOption = { id: string; productId: string; variantId?: string; name: string; unitId?: string; unitName: string; barcode?: string; stock?: number; costPrice?: number };
export type InventoryBalanceSummary = { totalProduct: number; totalVariant: number; lowStock: number; stockIn: number; stockOut: number; inventoryValue: number };
export type InventoryMovement = { id: string; productName: string; variantName?: string; warehouseName?: string; direction: 'IN' | 'OUT'; reason: string; quantity: number; before: number; after: number; date: string; note?: string; reference?: string };
export type StockOpname = { id: string; warehouseName?: string; date: string; status: 'draft' | 'finalized' | string; notes?: string; itemCount: number; differenceCount: number };
