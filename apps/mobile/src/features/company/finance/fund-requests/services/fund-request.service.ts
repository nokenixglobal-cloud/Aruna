import { apiRequest } from '@/lib/api';
import type { ApprovalLimit, FundRequest, FundRequestBudget, FundRequestTaxType } from '../types/fund-request.types';
import { normalizeFundRequest, unwrapFundRequest, unwrapFundRequestList } from '../utils/fund-request.utils';

export async function fetchFundRequests(token: string) {
  return unwrapFundRequestList<any>(await apiRequest('/company/accounting/fund-requests', token)).map(normalizeFundRequest).filter((row) => row.id);
}

export async function fetchFundRequest(token: string, id: string): Promise<FundRequest> {
  return normalizeFundRequest(unwrapFundRequest(await apiRequest(`/company/accounting/fund-requests/${encodeURIComponent(id)}`, token)));
}

export async function fetchActiveBudgets(token: string) {
  return unwrapFundRequestList<any>(await apiRequest('/company/accounting/budgets', token)).map((row) => ({ ...row, id: String(row.id ?? ''), status: String(row.status ?? ''), period_month: Number(row.period_month ?? 0), period_year: Number(row.period_year ?? 0) } as FundRequestBudget)).filter((row) => row.id && row.status === 'active');
}

export async function fetchFundRequestBudget(token: string, id: string): Promise<FundRequestBudget> {
  const value = unwrapFundRequest(await apiRequest(`/company/accounting/budgets/${encodeURIComponent(id)}`, token));
  return { ...value, id: String(value?.id ?? ''), status: String(value?.status ?? ''), allocations: (Array.isArray(value?.allocations) ? value.allocations : []).map((allocation: any) => ({ ...allocation, id: String(allocation.id ?? ''), items: (Array.isArray(allocation.items) ? allocation.items : []).map((item: any) => ({ ...item, id: String(item.id ?? ''), budget_amount: Number(item.budget_amount ?? 0), realization_total: Number(item.realization_total ?? 0) })) })) } as FundRequestBudget;
}

export async function fetchApprovalLimits(token: string) {
  return unwrapFundRequestList<any>(await apiRequest('/company/accounting/limit-approval', token)).map((row) => ({ ...row, id: String(row.id ?? ''), jabatan_id: String(row.jabatan_id ?? ''), nominal: Number(row.nominal ?? 0), is_active: row.is_active === true } as ApprovalLimit)).filter((row) => row.is_active && row.jabatan_id && row.jabatan_name);
}

export async function fetchFundRequestTaxTypes(token: string) {
  return unwrapFundRequestList<any>(await apiRequest('/company/accounting/tax-types', token)).map((row) => ({ ...row, id: String(row.id ?? ''), rate: Number(row.rate ?? 0), isActive: row.isActive ?? row.is_active ?? true } as FundRequestTaxType)).filter((row) => row.id && row.isActive);
}

export async function createFundRequest(token: string, body: FormData) {
  return apiRequest<any>('/company/accounting/fund-requests', token, { method: 'POST', body });
}
