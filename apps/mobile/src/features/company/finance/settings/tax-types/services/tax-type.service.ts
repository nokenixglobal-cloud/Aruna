//========================================================================================
//apps\mobile\src\features\company\finance\settings\tax-types\services\tax-type.service.ts
//========================================================================================
import type { FinanceSettingRecord, FinanceSettingValues } from '../../shared/types/finance-setting.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { unwrapList } from '../../shared/utils/finance-setting.utils';
const API = '/company/accounting/tax-types';
export async function listTaxTypes(token: string): Promise<FinanceSettingRecord[]> {
  return unwrapList<any>(await financeSettingRequest(token, API)).map((item) => ({ id: String(item.id ?? ''), name: String(item.name ?? item.code ?? 'Jenis pajak'), description: String(item.description ?? ''), summary: `${String(item.category ?? '')} · ${String(item.rate ?? 0)}%${item.code ? ` · ${item.code}` : ''}`, isActive: Boolean(item.is_active ?? item.isActive ?? true), raw: item }));
}
export async function saveTaxType(token: string, id: string | undefined, values: FinanceSettingValues) {
  const body = { ...values, rate: Number(values.rate.replace(',', '.') || 0), is_active: true };
  return financeSettingRequest(token, `${API}${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', body);
}
export async function toggleTaxType(token: string, id: string, active: boolean, password?: string) {
  return financeSettingRequest(token, `${API}/${encodeURIComponent(id)}`, 'PUT', { is_active: active }, password);
}
