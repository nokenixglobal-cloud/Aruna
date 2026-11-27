import { apiRequest } from '@/lib/api';
import { unwrapCashBankList } from '../utils/cash-bank.utils';
import type { CashBankAccount, CashLedgerEntry, CashTransferValues } from '../types/cash-bank.types';

export async function fetchCashBankAccounts(token: string): Promise<CashBankAccount[]> {
  return unwrapCashBankList<any>(await apiRequest('/company/accounting/cash-ledger', token)).map((row) => ({ id: String(row.id ?? ''), name: String(row.name ?? row.account_name ?? 'Akun kas'), type: (String(row.type ?? row.account_type ?? '').toUpperCase() === 'BANK' ? 'BANK' : 'KAS') as CashBankAccount['type'], balance: Number(row.balance ?? 0) })).filter((row) => row.id);
}

export async function fetchCashLedger(token: string, accountId: string, startDate?: string, endDate?: string): Promise<CashLedgerEntry[]> {
  const query = new URLSearchParams();
  if (startDate) query.set('start_date', startDate);
  if (endDate) query.set('end_date', endDate);
  const suffix = query.size ? `?${query.toString()}` : '';
  return unwrapCashBankList<any>(await apiRequest(`/company/accounting/cash-ledger/${encodeURIComponent(accountId)}${suffix}`, token)).map((row, index) => ({ ...row, id: String(row.id ?? `${accountId}-${row.posting_date ?? ''}-${index}`), posting_date: String(row.posting_date ?? ''), amount_in: Number(row.amount_in ?? 0), amount_out: Number(row.amount_out ?? 0) }));
}

export async function fetchCashAccountBalance(token: string, accountId: string) {
  const response = await apiRequest<any>(`/company/accounting/cash-ledger/${encodeURIComponent(accountId)}/balance`, token);
  const data = response?.data ?? response;
  return Number(data?.balance ?? 0);
}

export async function transferCash(token: string, values: CashTransferValues) {
  return apiRequest('/company/accounting/cash-transfers', token, { method: 'POST', body: JSON.stringify({ transfer_date: values.transfer_date, from_account_id: values.from_account_id, to_account_id: values.to_account_id, amount: Number(values.amount), description: values.description.trim() || undefined }) });
}
