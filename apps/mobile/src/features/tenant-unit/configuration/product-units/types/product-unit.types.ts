export type ProductUnitScope = { contextUuid: string; contextName: string; mode: 'TENANT' | 'UNIT' };
export type ProductUnitRecord = { id: string; name: string; symbol: string; description: string; isActive: boolean; masterProductUnitId: string | null };
export type ProductUnitDraft = { name: string; symbol: string; description: string };
export const EMPTY_PRODUCT_UNIT_DRAFT: ProductUnitDraft = { name: '', symbol: '', description: '' };
export type ProductUnitAction = 'delete' | 'toggle';
