import { apiRequest } from '@/lib/api';
import type { PaymentMethodDraft, PaymentMethodRecord, PaymentMethodScope, PaymentMethodTypeOption } from '../types/payment-method.types';
import { normalizePaymentMethod, normalizePaymentMethodTypes } from '../utils/payment-method.utils';

const METHODS_PATH = '/company/accounting/payment-methods';
const extractRows = (value: any): any[] => { const data = value?.data ?? value?.items ?? value; if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; return data && typeof data === 'object' && (data.id || data.uuid) ? [data] : []; };

export async function getPaymentMethods(token: string, scope: PaymentMethodScope): Promise<PaymentMethodRecord[]> {
  const result = await apiRequest<any>(METHODS_PATH, token);
  return extractRows(result).filter((row) => !row?.tenant_id && !row?.tenantId || String(row?.tenant_id ?? row?.tenantId) === scope.contextUuid).map(normalizePaymentMethod);
}
export async function getPaymentMethodTypes(token: string): Promise<PaymentMethodTypeOption[]> {
  const result = await apiRequest<any>('/master/constants/payment-method-types', token);
  return normalizePaymentMethodTypes(result);
}
export async function savePaymentMethod(token: string, draft: PaymentMethodDraft, record?: PaymentMethodRecord | null) {
  if (!draft.type.trim()) throw new Error('Pilih tipe metode pembayaran.');
  if (!draft.name.trim()) throw new Error('Nama metode pembayaran wajib diisi.');
  const body = { name: draft.name.trim(), type: draft.type.trim(), description: draft.description.trim() || null };
  return apiRequest(record ? `${METHODS_PATH}/${encodeURIComponent(record.id)}` : METHODS_PATH, token, { method: record ? 'PUT' : 'POST', body: JSON.stringify(body) });
}
export async function performPaymentMethodAction(token: string, record: PaymentMethodRecord, action: 'toggle' | 'delete') {
  if (action === 'delete') return apiRequest(`${METHODS_PATH}/${encodeURIComponent(record.id)}`, token, { method: 'DELETE' });
  return apiRequest(`${METHODS_PATH}/${encodeURIComponent(record.id)}`, token, { method: 'PATCH', body: JSON.stringify({ is_active: !record.isActive }) });
}
