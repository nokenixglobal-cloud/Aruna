import type { ProductCategoryRecord, ProductConfigurationDraft, ProductTypeRecord } from '../types/product-configuration.types';

export const EMPTY_PRODUCT_CONFIGURATION_DRAFT: ProductConfigurationDraft = { name: '', code: '', icon: 'package', description: '' };
const text = (value: unknown, fallback = '') => value == null ? fallback : String(value);
const bool = (value: unknown) => value === undefined || value === null ? true : value === true || value === 1 || value === '1';

export function normalizeCategory(row: any): ProductCategoryRecord {
  return { id: text(row?.id ?? row?.uuid), name: text(row?.name), code: text(row?.code), description: text(row?.description), icon: text(row?.icon, 'package'), isActive: bool(row?.is_active ?? row?.isActive), isCustom: Boolean(row?.is_custom ?? row?.isCustom), masterCategoryId: row?.master_product_category_id ?? row?.masterProductCategoryId ?? null, sortOrder: Number(row?.sort_order ?? row?.sortOrder ?? 0) };
}

export function normalizeType(row: any): ProductTypeRecord {
  return { id: text(row?.id ?? row?.uuid), categoryConfigurationId: text(row?.product_category_configuration_id ?? row?.productCategoryConfigurationId), name: text(row?.name), code: text(row?.code), description: text(row?.description), icon: text(row?.icon, 'package'), isActive: bool(row?.is_active ?? row?.isActive), isCustom: Boolean(row?.is_custom ?? row?.isCustom), masterTypeId: row?.master_product_type_id ?? row?.masterProductTypeId ?? null, sortOrder: Number(row?.sort_order ?? row?.sortOrder ?? 0) };
}

export function draftFromRecord(record?: ProductCategoryRecord | ProductTypeRecord | null): ProductConfigurationDraft {
  return record ? { name: record.name, code: record.code, icon: record.icon || 'package', description: record.description } : { ...EMPTY_PRODUCT_CONFIGURATION_DRAFT };
}

export function generatedCode(code: string, name: string) {
  return (code.trim() || name.trim()).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
}

export function hasAllMasterProductConfiguration(categories: ProductCategoryRecord[], types: ProductTypeRecord[], masterCategories: any[], masterTypes: any[]) {
  const categoryIds = new Set(categories.filter((item) => !item.isCustom && item.masterCategoryId).map((item) => String(item.masterCategoryId)));
  const typeIds = new Set(types.filter((item) => !item.isCustom && item.masterTypeId).map((item) => String(item.masterTypeId)));
  return masterCategories.length > 0 && masterCategories.every((item) => categoryIds.has(String(item.id))) && masterTypes.every((item) => typeIds.has(String(item.id)));
}
