export type ShowcaseScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT' };
export type ShowcaseRecord = { id: string; warehouseId: string; name: string; description: string; sortOrder: number; isActive: boolean };
export type ShowcaseDraft = Omit<ShowcaseRecord, 'id'>;
export type ShowcaseWarehouseOption = { value: string; label: string };
export const EMPTY_SHOWCASE_DRAFT: ShowcaseDraft = { warehouseId: '', name: '', description: '', sortOrder: 0, isActive: true };
