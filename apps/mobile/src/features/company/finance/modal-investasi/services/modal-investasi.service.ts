import { apiRequest } from '@/lib/api';
import type { EquityItem, ModalInvestasiFormValues, ModalInvestasiOption, ModalInvestasiSourceType } from '../types/modal-investasi.types';
import { unwrapEquityList } from '../utils/modal-investasi.utils';

export async function fetchEquityTransactions(token: string): Promise<EquityItem[]> {
  return unwrapEquityList<any>(await apiRequest('/company/accounting/equity-transactions', token)).map((row) => ({ id: String(row.id ?? ''), partyId: row.party_id == null ? undefined : String(row.party_id), partyName: row.party_name ?? row.full_name ?? undefined, partyType: row.party_type ?? undefined, cashAccountId: row.account_id == null ? row.cash_account_id == null ? undefined : String(row.cash_account_id) : String(row.account_id), cashAccountName: row.cash_account_name ?? undefined, bankName: row.bank_name ?? undefined, cashAccountNumber: row.account_number ?? undefined, sourceType: String(row.source_type ?? 'CAPITAL_ADDITION') as ModalInvestasiSourceType, amountIn: Number(row.amount_in ?? row.amount ?? 0), transactionDate: String(row.transaction_date ?? ''), description: row.description ?? undefined })).filter((row) => row.id);
}

export async function fetchEquityMasterData(token: string, companyId?: string) {
  const [accountResponse, companyResponse] = await Promise.all([
    apiRequest<any>('/company/accounting/cash-accounts', token),
    apiRequest<any>('/core/company/identity/me', token, { cache: 'no-store' }),
  ]);
  const accounts = unwrapEquityList<any>(accountResponse).filter((row) => row.is_active ?? row.isActive ?? true).map((row): ModalInvestasiOption => ({ value: String(row.id ?? ''), label: String(row.account_name ?? row.accountName ?? row.name ?? 'Akun kas'), description: [row.account_type ?? row.accountType, row.bank_name ?? row.bankName, row.account_number ?? row.accountNumber].filter(Boolean).join(' · ') })).filter((row) => row.value);
  const company = companyResponse?.data?.data ?? companyResponse?.data ?? companyResponse;
  const ownerCompanyId = String(company?.id ?? companyId ?? '');
  const isKoperasi = /koperasi/i.test(`${company?.company_type_name ?? ''} ${company?.company_type_kode ?? ''} ${company?.company_type ?? ''}`);
  const parties = !ownerCompanyId || isKoperasi ? [] : unwrapEquityList<any>(await apiRequest(`/company/owners/${encodeURIComponent(ownerCompanyId)}`, token)).map((row): ModalInvestasiOption => ({ value: String(row.id ?? ''), label: String(row.full_name ?? row.name ?? 'Pemilik / Investor'), description: row.ownership_role ? String(row.ownership_role) : undefined })).filter((row) => row.value);
  return { accounts, parties, company, isKoperasi };
}

export async function createEquityTransaction(token: string, form: ModalInvestasiFormValues) {
  return apiRequest('/company/accounting/equity-transactions', token, { method: 'POST', body: JSON.stringify({ transaction_date: form.transaction_date, cash_account_id: form.cash_account_id, source_type: form.source_type, amount: Number(form.amount), party_id: form.party_id || undefined, description: form.description.trim() || undefined }) });
}
