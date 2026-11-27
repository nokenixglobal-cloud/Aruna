//======================================================================================================
//apps\mobile\src\features\company\finance\settings\metode-pembayaran\services\payment-method.service.ts
//======================================================================================================
import type { FinanceSettingOption, FinanceSettingRecord, FinanceSettingValues } from '../../shared/types/finance-setting.types';
import { financeSettingRequest } from '../../shared/services/finance-setting-api';
import { unwrapList } from '../../shared/utils/finance-setting.utils';
const API = '/company/accounting/payment-methods';
export async function listPaymentMethods(token: string): Promise<FinanceSettingRecord[]> {
  return unwrapList<any>(await financeSettingRequest(token, API)).map((item) => ({ id: String(item.id ?? ''), name: String(item.name ?? 'Metode pembayaran'), description: String(item.description ?? ''), summary: String(item.type ?? ''), isActive: Boolean(item.is_active ?? item.isActive ?? true), raw: item }));
}
export async function listPaymentMethodOptions(token: string): Promise<FinanceSettingOption[]> {
  return unwrapList<any>(await financeSettingRequest(token, '/master/constants/payment-method-types')).map((item) => ({ value: String(item.value ?? item.code ?? ''), label: String(item.label ?? item.name ?? '') })).filter((item) => item.value);
}
export async function savePaymentMethod(token: string, id: string | undefined, values: FinanceSettingValues) {
  return financeSettingRequest(token, `${API}${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', { name: values.name.trim(), type: values.type.trim(), description: values.description?.trim() ?? '', unit_uuids: [] });
}
export async function togglePaymentMethod(token: string, id: string, active: boolean) {
  return financeSettingRequest(token, `${API}/${encodeURIComponent(id)}`, 'PATCH', { is_active: active });
}
