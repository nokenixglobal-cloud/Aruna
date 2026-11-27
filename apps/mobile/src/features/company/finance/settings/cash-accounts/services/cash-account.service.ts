//================================================================================================
//apps\mobile\src\features\company\finance\settings\cash-accounts\services\cash-account.service.ts
//================================================================================================
import type { FinanceSettingRecord, FinanceSettingValues } from '../../shared/types/finance-setting.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { unwrapList } from '../../shared/utils/finance-setting.utils';
const API = '/company/accounting/cash-accounts';
export async function listCashAccounts(token: string): Promise<FinanceSettingRecord[]> {
  return unwrapList<any>(await financeSettingRequest(token, API)).map((item) => ({ id: String(item.id ?? ''), name: String(item.account_name ?? item.accountName ?? item.name ?? 'Akun kas'), description: String(item.description ?? ''), summary: [item.account_type ?? item.accountType, item.bank_name ?? item.bankName, item.account_number ?? item.accountNumber].filter(Boolean).join(' · '), isActive: Boolean(item.is_active ?? item.isActive ?? true), raw: item }));
}
export async function saveCashAccount(token: string, id: string | undefined, values: FinanceSettingValues) {
  return financeSettingRequest(token, `${API}${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])));
}
export async function toggleCashAccount(token: string, id: string, active: boolean) {
  return financeSettingRequest(token, `${API}/${encodeURIComponent(id)}/toggle`, 'POST', { isActive: active });
}
