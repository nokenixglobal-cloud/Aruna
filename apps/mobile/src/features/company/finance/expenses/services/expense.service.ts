import { apiRequest } from '@/lib/api';
import type { ApprovedFundRequest, ExpenseBudget, ExpenseCashAccount, ExpensePaymentMethod, ExpenseRecord, ExpenseSummary } from '../types/expense.types';
import { unwrapExpenseList } from '../utils/expense.utils';

export async function fetchExpenseRecords(token: string) {
  return unwrapExpenseList<any>(await apiRequest('/company/accounting/expense-records', token)).map((row) => ({ ...row, id: String(row.id ?? ''), amount: Number(row.amount ?? 0), remaining_budget: Number(row.remaining_budget ?? 0) })).filter((row) => row.id);
}

export async function fetchExpenseSummary(token: string): Promise<ExpenseSummary> {
  const response = await apiRequest<any>('/company/accounting/expense-records/summary', token);
  const data = response?.data ?? response ?? {};
  return { total: Number(data.total ?? 0), categories: Array.isArray(data.categories) ? data.categories.map((item: any) => ({ name: String(item.name ?? item.category_name ?? 'Kategori'), total: Number(item.total ?? item.amount ?? 0) })) : [] };
}

export async function fetchExpenseFormData(token: string) {
  const [requestsResponse, accountsResponse, budgetsResponse, methodsResponse] = await Promise.all([
    apiRequest('/company/accounting/fund-requests?status=approved', token),
    apiRequest('/company/accounting/cash-accounts', token),
    apiRequest('/company/accounting/budgets', token),
    apiRequest('/company/accounting/payment-methods', token),
  ]);
  const requests = unwrapExpenseList<any>(requestsResponse).map((row) => ({ ...row, id: String(row.id ?? ''), budget_id: row.budget_id == null ? null : String(row.budget_id), budget_item_id: row.budget_item_id == null ? null : String(row.budget_item_id), allocation_id: row.allocation_id == null ? null : String(row.allocation_id), expense_category_id: row.expense_category_id == null ? null : String(row.expense_category_id), expense_type_id: row.expense_type_id == null ? null : String(row.expense_type_id), amount: Number(row.amount ?? 0) } as ApprovedFundRequest)).filter((row) => row.id && String(row.status ?? '').toLowerCase() === 'approved');
  const accounts = unwrapExpenseList<ExpenseCashAccount>(accountsResponse).map((row) => ({ ...row, id: String(row.id ?? ''), name: String(row.accountName ?? row.account_name ?? row.name ?? 'Akun kas') })).filter((row) => row.id);
  const budgets = unwrapExpenseList<any>(budgetsResponse).map((row) => ({ ...row, id: String(row.id ?? ''), allocations: (Array.isArray(row.allocations) ? row.allocations : []).map((allocation: any) => ({ ...allocation, id: String(allocation.id ?? ''), items: (Array.isArray(allocation.items) ? allocation.items : []).map((item: any) => ({ ...item, id: item.id == null ? undefined : String(item.id), expense_category_id: item.expense_category_id == null ? null : String(item.expense_category_id), expense_type_id: item.expense_type_id == null ? null : String(item.expense_type_id), budget_amount: Number(item.budget_amount ?? 0), realization_total: Number(item.realization_total ?? 0) })) })) } as ExpenseBudget)).filter((row) => row.id);
  const methods = unwrapExpenseList<ExpensePaymentMethod>(methodsResponse).filter((row) => row.code && row.name);
  const balances = Object.fromEntries(await Promise.all(accounts.map(async (account) => {
    try {
      const response = await apiRequest<any>(`/company/accounting/cash-accounts/${encodeURIComponent(account.id)}/balance`, token);
      return [account.id, Number(response?.data?.balance ?? response?.balance ?? 0)];
    } catch {
      return [account.id, 0];
    }
  })));
  return { requests, accounts, budgets, methods, balances };
}

export async function createExpense(token: string, body: FormData) {
  return apiRequest('/company/accounting/expense-records', token, { method: 'POST', body });
}

export async function deleteExpense(token: string, id: string, ownerPassword: string) {
  return apiRequest(`/company/accounting/expense-records/${encodeURIComponent(id)}`, token, { method: 'DELETE', headers: { Authorization: `Tenant ${ownerPassword.trim()}` } });
}
