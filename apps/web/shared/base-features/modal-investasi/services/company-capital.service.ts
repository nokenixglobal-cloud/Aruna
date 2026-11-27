import axios from '@/lib/axios';
import type { ModalInvestasiOption } from '../types/equity.types';
import type { CreateCompanyCapitalPayload } from '../types/company-capital.types';

export async function getCompanyCapitalCashAccounts(): Promise<ModalInvestasiOption[]> {
  const response = await axios.get('/company/accounting/cash-accounts');
  const payload = response.data;
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];

  return rows
    .filter((account: any) => account.is_active ?? account.isActive ?? true)
    .map((account: any) => {
      const details = [
        account.account_code ?? account.accountCode,
        account.account_name ?? account.accountName ?? 'Akun Kas',
        account.bank_name ?? account.bankName,
        account.account_holder_name ?? account.accountHolderName,
        account.account_number ?? account.accountNumber,
      ].filter(Boolean);
      return { label: details.join(' · '), value: String(account.id) };
    });
}

export async function getCompanyCapitalOwners(companyId?: string): Promise<ModalInvestasiOption[]> {
  if (!companyId) return [];
  const response = await axios.get(`/company/owners/${companyId}`);
  const payload = response.data;
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return rows.map((owner: any) => ({ label: owner.full_name ?? 'Pemilik / Investor', value: String(owner.id) }));
}

export async function createCompanyCapital(payload: CreateCompanyCapitalPayload) {
  const response = await axios.post('/company/accounting/equity-transactions', payload);
  return response.data;
}
