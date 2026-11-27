export type WarehouseScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT' };
export type WarehouseRecord = { id: string; name: string; code: string; description: string; capacity: string; temperature: string; productUnitId: string; address: string; isActive: boolean };
export type WarehouseDraft = Omit<WarehouseRecord, 'id'>;
export type WarehouseUnitOption = { value: string; label: string };
export const EMPTY_WAREHOUSE_DRAFT: WarehouseDraft = { name: '', code: '', description: '', capacity: '', temperature: '', productUnitId: '', address: '', isActive: true };
