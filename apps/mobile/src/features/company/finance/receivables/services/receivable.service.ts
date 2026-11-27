import { apiRequest } from '@/lib/api';
import type { ReceivableForm, ReceivablePaymentForm, ReceivableRecord } from '../types/receivable.types';
import { unwrapReceivables } from '../utils/receivable.utils';

export async function fetchReceivables(token: string): Promise<ReceivableRecord[]> {
  const response = await apiRequest<any>('/company/accounting/receivables', token);
  return unwrapReceivables(response).map((row) => ({
    ...row,
    id: String(row.id),
    amount: Number(row.amount ?? 0),
    amount_paid: Number(row.amount_paid ?? 0),
    outstanding_amount: Number(row.outstanding_amount ?? 0),
  }));
}

export async function fetchReceivableCashAccounts(token: string) {
  const response = await apiRequest<any>('/company/accounting/cash-accounts', token);
  return unwrapReceivables(response)
    .filter((account) => account.is_active ?? account.isActive ?? true)
    .map((account) => ({
      value: String(account.id),
      label: [account.account_name ?? account.accountName, account.bank_name ?? account.bankName, account.account_number ?? account.accountNumber].filter(Boolean).join(' · '),
      description: [account.account_type ?? account.accountType, account.account_holder_name ?? account.accountHolderName].filter(Boolean).join(' · '),
    })).filter((account) => account.value);
}

export async function createManualReceivable(token: string, form: ReceivableForm) {
  return apiRequest('/company/accounting/receivables/manual', token, {
    method: 'POST',
    body: JSON.stringify({ ...form, amount: Number(form.amount.replace(/\D/g, '')), due_date: form.due_date || undefined }),
  });
}

export async function recordManualReceivablePayment(token: string, id: string, form: ReceivablePaymentForm) {
  return apiRequest(`/company/accounting/receivables/${encodeURIComponent(id)}/payments`, token, {
    method: 'POST',
    body: JSON.stringify({ ...form, amount: Number(form.amount.replace(/\D/g, '')) }),
  });
}
