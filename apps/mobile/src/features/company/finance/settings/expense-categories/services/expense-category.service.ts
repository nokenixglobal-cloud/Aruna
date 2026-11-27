//=========================================================================================================
//apps\mobile\src\features\company\finance\settings\expense-categories\services\expense-category.service.ts
//=========================================================================================================
import type { CategoryDefaultStatus, CategoryTypeActionTarget, CategoryTypeFormValues, ManagedCategory, ManagedCategoryType } from '../../shared/types/category-types.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { unwrapList } from '../../shared/utils/finance-setting.utils';

const CATEGORY_API = '/company/accounting/expense-categories';
const TYPE_API = '/company/accounting/expense-types';

function normalizeType(item: any): ManagedCategoryType {
  return { id: String(item?.id ?? ''), categoryId: String(item?.category_id ?? item?.categoryId ?? ''), masterTypeId: item?.master_type_id ?? item?.masterTypeId ?? null, name: String(item?.name ?? ''), description: String(item?.description ?? ''), isActive: Boolean(item?.is_active ?? item?.isActive ?? true) };
}

function normalizeCategory(item: any): ManagedCategory {
  const types = Array.isArray(item?.types) ? item.types.map(normalizeType) : [];
  return { id: String(item?.id ?? ''), masterCategoryId: item?.master_category_id ?? item?.masterCategoryId ?? null, name: String(item?.name ?? ''), description: String(item?.description ?? ''), isActive: Boolean(item?.is_active ?? item?.isActive ?? true), types };
}

export async function listExpenseCategories(token: string) {
  return unwrapList<any>(await financeSettingRequest(token, CATEGORY_API)).map(normalizeCategory);
}
export async function createExpenseCategory(token: string, values: CategoryTypeFormValues) {
  return financeSettingRequest(token, CATEGORY_API, 'POST', { name: values.name.trim(), description: values.description.trim() });
}
export async function updateExpenseCategory(token: string, id: string, values: CategoryTypeFormValues) {
  return financeSettingRequest(token, `${CATEGORY_API}/${encodeURIComponent(id)}`, 'PATCH', { name: values.name.trim(), description: values.description.trim() });
}
export async function createExpenseType(token: string, values: CategoryTypeFormValues & { categoryId: string }) {
  return financeSettingRequest(token, TYPE_API, 'POST', { categoryId: values.categoryId, name: values.name.trim(), description: values.description.trim() });
}
export async function updateExpenseType(token: string, id: string, values: CategoryTypeFormValues & { categoryId: string }) {
  return financeSettingRequest(token, `${TYPE_API}/${encodeURIComponent(id)}`, 'PATCH', { categoryId: values.categoryId, name: values.name.trim(), description: values.description.trim() });
}
export async function performExpenseCategoryAction(token: string, target: CategoryTypeActionTarget, password: string) {
  const base = target.entity === 'kategori' ? CATEGORY_API : TYPE_API;
  const path = `${base}/${encodeURIComponent(target.id)}`;
  if (target.action === 'delete') return financeSettingRequest(token, path, 'DELETE', undefined, password.trim());
  return financeSettingRequest(token, path, 'PATCH', { is_active: Boolean(target.nextStatus) }, password.trim());
}
export async function getExpenseCategoryDefaultStatus(token: string): Promise<CategoryDefaultStatus> {
  const response: any = await financeSettingRequest(token, `${CATEGORY_API}/default-status`);
  const result = response?.data ?? response;
  return { available: Boolean(result?.available), availableCategories: Number(result?.availableCategories ?? 0), availableTypes: Number(result?.availableTypes ?? 0) };
}
export async function useDefaultExpenseCategories(token: string) {
  return financeSettingRequest(token, `${CATEGORY_API}/use-default`, 'POST');
}
