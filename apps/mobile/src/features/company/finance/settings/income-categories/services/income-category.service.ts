//=======================================================================================================
//apps\mobile\src\features\company\finance\settings\income-categories\services\income-category.service.ts
//=======================================================================================================
import type { CategoryTypeActionTarget, CategoryTypeFormValues, ManagedCategory, ManagedCategoryType } from '../../shared/types/category-types.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { unwrapList } from '../../shared/utils/finance-setting.utils';

const CATEGORY_API = '/company/accounting/income-categories';
const TYPE_API = '/company/accounting/income-types';

function normalizeType(item: any): ManagedCategoryType {
  return { id: String(item?.id ?? ''), categoryId: String(item?.category_id ?? item?.categoryId ?? ''), masterTypeId: item?.master_type_id ?? item?.masterTypeId ?? null, name: String(item?.name ?? ''), description: String(item?.description ?? ''), isActive: Boolean(item?.is_active ?? item?.isActive ?? true) };
}
function normalizeCategory(item: any): ManagedCategory {
  const types = Array.isArray(item?.types) ? item.types.map(normalizeType) : [];
  return { id: String(item?.id ?? ''), masterCategoryId: item?.master_category_id ?? item?.masterCategoryId ?? null, name: String(item?.name ?? ''), description: String(item?.description ?? ''), isActive: Boolean(item?.is_active ?? item?.isActive ?? true), types };
}
export async function listIncomeCategories(token: string) {
  return unwrapList<any>(await financeSettingRequest(token, CATEGORY_API)).map(normalizeCategory);
}
export async function createIncomeCategory(token: string, values: CategoryTypeFormValues) {
  return financeSettingRequest(token, CATEGORY_API, 'POST', { name: values.name.trim(), description: values.description.trim() });
}
export async function updateIncomeCategory(token: string, id: string, values: CategoryTypeFormValues) {
  return financeSettingRequest(token, `${CATEGORY_API}/${encodeURIComponent(id)}`, 'PATCH', { name: values.name.trim(), description: values.description.trim() });
}
export async function createIncomeType(token: string, values: CategoryTypeFormValues & { categoryId: string }) {
  return financeSettingRequest(token, TYPE_API, 'POST', { categoryId: values.categoryId, name: values.name.trim(), description: values.description.trim() });
}
export async function updateIncomeType(token: string, id: string, values: CategoryTypeFormValues & { categoryId: string }) {
  return financeSettingRequest(token, `${TYPE_API}/${encodeURIComponent(id)}`, 'PATCH', { categoryId: values.categoryId, name: values.name.trim(), description: values.description.trim() });
}
export async function performIncomeCategoryAction(token: string, target: CategoryTypeActionTarget, password: string) {
  const base = target.entity === 'kategori' ? CATEGORY_API : TYPE_API;
  const path = `${base}/${encodeURIComponent(target.id)}`;
  if (target.action === 'delete') return financeSettingRequest(token, path, 'DELETE', undefined, password.trim());
  return financeSettingRequest(token, path, 'PATCH', { is_active: Boolean(target.nextStatus) }, password.trim());
}
