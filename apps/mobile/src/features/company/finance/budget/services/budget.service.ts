//==========================================================================
//apps\mobile\src\features\company\finance\budget\services\budget.service.ts
//==========================================================================
import { apiRequest } from '@/lib/api';
import type { AccountingPeriod, Budget, BudgetAllocation, BudgetHistoryItem, ExpenseCategory, ExpenseType } from '../types/budget.types';
import { unwrapList, unwrapObject } from '../utils/budget.utils';

export async function fetchBudgetPeriods(token: string) {
  return unwrapList<AccountingPeriod>(await apiRequest('/pengaturan/periode', token));
}

export async function fetchBudgets(token: string) {
  return unwrapList<Budget>(await apiRequest('/company/accounting/budgets', token));
}

export async function fetchExpenseCategories(token: string) {
  return unwrapList<ExpenseCategory>(await apiRequest('/company/accounting/expense-categories', token));
}

export async function fetchExpenseTypes(token: string, categoryId: string) {
  return unwrapList<ExpenseType>(await apiRequest(`/company/accounting/expense-types?expense_category_id=${encodeURIComponent(categoryId)}`, token));
}

export async function fetchBudgetDetail(token: string, budgetId: string) {
  return unwrapObject<Budget>(await apiRequest(`/company/accounting/budgets/${encodeURIComponent(budgetId)}`, token));
}

export async function fetchBudgetTemplate(token: string, budgetId: string) {
  const response = await apiRequest<{ allocations?: BudgetAllocation[] }>(`/company/accounting/budgets/${encodeURIComponent(budgetId)}/template`, token);
  return unwrapObject<{ allocations?: BudgetAllocation[] }>(response).allocations ?? [];
}

export async function fetchBudgetHistory(token: string, budgetId: string) {
  const response = await apiRequest<any>(`/company/accounting/budgets/${encodeURIComponent(budgetId)}/history`, token);
  const data = unwrapObject<any>(response);
  return unwrapList<BudgetHistoryItem>(data?.history ?? data);
}

export async function fetchBudgetItem(token: string, itemId: string) {
  return unwrapObject<any>(await apiRequest(`/company/accounting/budget-items/${encodeURIComponent(itemId)}`, token));
}

export async function createBudget(token: string, payload: { name: string; accounting_period_id: string; allocations: unknown[] }) {
  return apiRequest('/company/accounting/budgets', token, { method: 'POST', body: JSON.stringify(payload) });
}

export async function finalizeBudget(token: string, budgetId: string) {
  return apiRequest(`/company/accounting/budgets/${encodeURIComponent(budgetId)}/finalize`, token, { method: 'POST' });
}

export async function reviseBudget(token: string, budgetId: string, password: string, items: unknown[]) {
  return apiRequest(`/company/accounting/budgets/${encodeURIComponent(budgetId)}/revise`, token, {
    method: 'POST',
    headers: { 'x-tenant-password': password.trim() },
    body: JSON.stringify({ items }),
  });
}

export async function updateBudgetItem(token: string, itemId: string, patch: { expense_type_name?: string; budget_amount?: number; note?: string }) {
  return apiRequest(`/company/accounting/budget-items/${encodeURIComponent(itemId)}`, token, { method: 'PUT', body: JSON.stringify(patch) });
}
