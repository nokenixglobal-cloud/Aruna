import axios from '@/lib/axios';
import type { ReceivableForm, ReceivablePaymentForm, ReceivablePaymentRecord, ReceivableRecord } from '../types/receivable.types';

function unwrap<T>(response: any): T[] {
  const data = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(data) ? data : [];
}

export async function getReceivables(): Promise<ReceivableRecord[]> {
  const response = await axios.get('/company/accounting/receivables');
  return unwrap<ReceivableRecord>(response.data);
}

export async function getReceivablePaymentHistory(id: string): Promise<ReceivablePaymentRecord[]> {
  const response = await axios.get(`/company/accounting/receivables/${encodeURIComponent(id)}/payments`);
  return unwrap<ReceivablePaymentRecord>(response.data);
}

export async function getReceivableCashAccounts() {
  const response = await axios.get('/company/accounting/cash-accounts');
  return unwrap<any>(response.data)
    .filter((account) => account.is_active ?? account.isActive ?? true)
    .map((account) => ({
      value: String(account.id),
      label: [account.account_code ?? account.accountCode, account.account_name ?? account.accountName, account.bank_name ?? account.bankName, account.account_number ?? account.accountNumber].filter(Boolean).join(' · '),
    }));
}

export async function createManualReceivable(form: ReceivableForm) {
  return axios.post('/company/accounting/receivables/manual', {
    ...form,
    amount: Number(form.amount.replace(/\D/g, '')),
    due_date: form.due_date || undefined,
  });
}

export async function recordReceivablePayment(id: string, form: ReceivablePaymentForm) {
  return axios.post(`/company/accounting/receivables/${encodeURIComponent(id)}/payments`, {
    ...form,
    amount: Number(form.amount.replace(/\D/g, '')),
  });
}
