//===================================================================================================
//apps\mobile\src\features\company\finance\settings\limit-approval\services\limit-approval.service.ts
//===================================================================================================
import type { FinanceSettingOption, FinanceSettingRecord, FinanceSettingValues } from '../../shared/types/finance-setting.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { settingCurrency, unwrapList } from '../../shared/utils/finance-setting.utils';
const API = '/company/accounting/limit-approval';
export async function listLimitApprovals(token: string): Promise<FinanceSettingRecord[]> {
  return unwrapList<any>(await financeSettingRequest(token, API)).map((item) => ({ id: String(item.id ?? ''), name: String(item.role_name ?? item.roleName ?? item.name ?? 'Peran'), description: String(item.keterangan ?? ''), summary: `Batas ${settingCurrency(item.nominal)}`, isActive: Boolean(item.is_active ?? item.isActive ?? true), raw: item }));
}
export async function listCompanyRoles(token: string, companyId?: string | null): Promise<FinanceSettingOption[]> {
  if (!companyId) return [];
  return unwrapList<any>(await financeSettingRequest(token, `/core/company-roles/company/${encodeURIComponent(companyId)}`)).filter((item) => item.is_active !== false).map((item) => ({ value: String(item.id ?? ''), label: String(item.name ?? item.role_name ?? '') })).filter((item) => item.value);
}
export async function saveLimitApproval(token: string, id: string | undefined, values: FinanceSettingValues) {
  const body = { role_id: values.role_id, nominal: Number(values.nominal.replace(/[^\d]/g, '') || 0), keterangan: values.keterangan?.trim() ?? '' };
  return financeSettingRequest(token, `${API}${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', body);
}
export async function toggleLimitApproval(token: string, id: string, active: boolean, password?: string) {
  return financeSettingRequest(token, `${API}/${encodeURIComponent(id)}`, 'PUT', { is_active: active }, password);
}
