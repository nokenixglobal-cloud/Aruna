import { apiRequest } from '@/lib/api';
import { incomeList } from '../utils/income.utils';
import type { IncomeAccount, IncomeCategory, IncomeOption, IncomeRecord } from '../types/income.types';

export async function fetchIncomeRecords(token: string): Promise<IncomeRecord[]> {
  return incomeList<any>(await apiRequest('/company/accounting/income-records', token)).map((row) => ({ ...row, id: String(row.id ?? ''), income_date: String(row.income_date ?? row.date ?? ''), amount: Number(row.amount ?? 0) })).filter((row) => row.id);
}

export async function fetchIncomeMasterData(token: string) {
  const [accountsResponse, categoriesResponse, methodsResponse] = await Promise.all([
    apiRequest('/company/accounting/cash-accounts', token),
    apiRequest('/company/accounting/income-categories', token),
    apiRequest('/company/accounting/payment-methods', token),
  ]);
  const accounts = incomeList<any>(accountsResponse).filter((row) => row.is_active ?? row.isActive ?? true).map((row): IncomeAccount => ({ id: String(row.id ?? ''), name: String(row.account_name ?? row.accountName ?? row.name ?? 'Akun kas') })).filter((row) => row.id);
  const categories = incomeList<any>(categoriesResponse).filter((row) => row.is_active ?? row.isActive ?? true).map((row): IncomeCategory => ({ id: String(row.id ?? ''), name: String(row.name ?? row.category_name ?? 'Kategori'), types: (Array.isArray(row.types) ? row.types : Array.isArray(row.income_types) ? row.income_types : []).filter((type: any) => type.is_active ?? type.isActive ?? true).map((type: any) => ({ id: String(type.id ?? ''), name: String(type.name ?? type.type_name ?? 'Jenis') })).filter((type: IncomeOption) => type.id) })).filter((row) => row.id);
  const methods = incomeList<any>(methodsResponse).map((row): IncomeOption => ({ id: String(row.code ?? row.id ?? ''), code: String(row.code ?? ''), name: String(row.name ?? row.label ?? '') })).filter((row) => row.id && row.name);
  const balances = Object.fromEntries(await Promise.all(accounts.map(async (account) => {
    try { const response = await apiRequest<any>(`/company/accounting/cash-accounts/${encodeURIComponent(account.id)}/balance`, token); return [account.id, Number(response?.data?.balance ?? response?.balance ?? 0)]; }
    catch { return [account.id, 0]; }
  })));
  return { accounts, categories, methods, balances };
}

export async function createIncome(token: string, body: { income_date: string; cash_account_id: string; category_id: string; type_id: string; amount: number; payment_method: string; reference_no: string; description: string }) {
  return apiRequest('/company/accounting/income-records', token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
