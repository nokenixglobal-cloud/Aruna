import { apiRequest } from '@/lib/api';
import type { CustomerTypeDraft, CustomerTypeRecord, CustomerTypeScope } from '../types/customer-type.types';
import { normalizeCustomerType, parseCustomerTypeNumber } from '../utils/customer-type.utils';

const extractRows = (value: any): any[] => { const data = value?.data ?? value?.items ?? value; if (Array.isArray(data)) return data; if (Array.isArray(data?.data)) return data.data; return data && typeof data === 'object' && (data.id || data.uuid) ? [data] : []; };
const queryFor = (scope: CustomerTypeScope) => { const query = new URLSearchParams(); if (scope.mode === 'TENANT') query.set('tenant_id', scope.contextUuid); else { if (!scope.companyId) throw new Error('Data company belum tersedia untuk memuat Customer Type.'); query.set('company_id', scope.companyId); query.set('unit_uuid', scope.contextUuid); } return query.toString(); };
const ownership = (scope: CustomerTypeScope) => scope.mode === 'TENANT' ? { tenant_id: scope.contextUuid, company_id: null, unit_uuid: null } : { tenant_id: null, company_id: scope.companyId, unit_uuid: null };
const saveBody = (scope: CustomerTypeScope, draft: CustomerTypeDraft) => ({ ...ownership(scope), name: draft.name.trim(), code: draft.code.trim().toUpperCase() || null, description: draft.description.trim() || null, default_discount: parseCustomerTypeNumber(draft.defaultDiscount, true), credit_limit: parseCustomerTypeNumber(draft.creditLimit), payment_term: parseCustomerTypeNumber(draft.paymentTerm), is_active: draft.isActive, unit_uuid: null });

export async function getCustomerTypes(token: string, scope: CustomerTypeScope): Promise<CustomerTypeRecord[]> {
  const result = await apiRequest<any>(`/customer-types?${queryFor(scope)}`, token);
  return extractRows(result).map(normalizeCustomerType);
}
export async function saveCustomerType(token: string, scope: CustomerTypeScope, draft: CustomerTypeDraft, existing?: CustomerTypeRecord | null) {
  if (scope.mode !== 'TENANT') throw new Error('Customer Type pada unit dikelola oleh Company dan hanya dapat dilihat.');
  if (!draft.name.trim()) throw new Error('Nama Customer Type wajib diisi.');
  const body = { ...saveBody(scope, draft), ...(existing ? { id: existing.id } : {}) };
  return apiRequest<any>('/customer-types', token, { method: existing ? 'PUT' : 'POST', body: JSON.stringify(body) });
}
export async function deleteCustomerType(token: string, scope: CustomerTypeScope, record: CustomerTypeRecord) {
  if (scope.mode !== 'TENANT') throw new Error('Customer Type pada unit dikelola oleh Company dan hanya dapat dilihat.');
  return apiRequest(`/customer-types/${encodeURIComponent(record.id)}?${queryFor(scope)}`, token, { method: 'DELETE' });
}
