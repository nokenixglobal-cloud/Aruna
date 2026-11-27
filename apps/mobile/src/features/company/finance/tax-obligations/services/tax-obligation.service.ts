import { apiRequest } from '@/lib/api';
import { listTaxTypes } from '../../settings/tax-types/services/tax-type.service';
import type { TaxObligationForm, TaxObligationRecord, TaxPaymentForm, TaxTypeOption } from '../types/tax-obligation.types';
import { unwrapTaxData } from '../utils/tax-obligation.utils';

export async function fetchTaxObligations(token: string): Promise<TaxObligationRecord[]> {
  const response = await apiRequest<any>('/company/accounting/tax-obligations', token);
  return unwrapTaxData(response).map((row) => ({ ...row, id: String(row.id), tax_base: Number(row.tax_base ?? 0), amount: Number(row.amount ?? 0), amount_paid: Number(row.amount_paid ?? 0), outstanding_amount: Number(row.outstanding_amount ?? 0), tax_rate: Number(row.tax_rate ?? 0) }));
}

export async function fetchConfiguredTaxTypes(token: string): Promise<TaxTypeOption[]> {
  const records = await listTaxTypes(token);
  return records.filter((item) => item.isActive).map((item) => ({ id: item.id, code: String(item.raw.code ?? ''), category: String(item.raw.category ?? ''), type: String(item.raw.type ?? ''), name: item.name, rate: Number(item.raw.rate ?? 0), is_active: true }));
}

export async function fetchTaxCashAccounts(token: string) {
  const response = await apiRequest<any>('/company/accounting/cash-accounts', token);
  return unwrapTaxData(response).filter((item) => item.is_active ?? item.isActive ?? true).map((item) => ({ value: String(item.id), label: [item.account_name ?? item.accountName, item.bank_name ?? item.bankName, item.account_number ?? item.accountNumber].filter(Boolean).join(' · '), description: String(item.account_type ?? item.accountType ?? '') })).filter((item) => item.value);
}

export async function createTaxObligation(token: string, form: TaxObligationForm) {
  return apiRequest('/company/accounting/tax-obligations', token, { method: 'POST', body: JSON.stringify({ ...form, tax_base: Number(form.tax_base.replace(/\D/g, '') || 0), amount: Number(form.amount.replace(/\D/g, '')), due_date: form.due_date || undefined }) });
}

export async function recordTaxPayment(token: string, id: string, form: TaxPaymentForm) {
  return apiRequest(`/company/accounting/tax-obligations/${encodeURIComponent(id)}/payments`, token, { method: 'POST', body: JSON.stringify({ ...form, amount: Number(form.amount.replace(/\D/g, '')) }) });
}
