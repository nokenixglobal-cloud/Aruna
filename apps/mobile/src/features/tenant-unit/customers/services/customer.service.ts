//===========================================================================
//apps\mobile\src\features\tenant-unit\customers\services\customer.service.ts
//===========================================================================
import { apiRequest } from '@/lib/api';
import type { Customer, CustomerMode, CustomerQuery, CustomerSavePayload, CustomerTypeOption } from '../types/customer.types';

const CUSTOMER_API = '/companies/customers';
const CUSTOMER_TYPE_API = '/customer-types';

function rowsOf(payload: any): any[] {
  let value = payload;
  for (let depth = 0; depth < 6; depth += 1) {
    if (Array.isArray(value)) return value;
    value = value?.data ?? value?.customers ?? value?.customerTypes ?? value?.customer_types ?? value?.items ?? value?.rows;
  }
  return [];
}

function entityOf<T>(payload: any, keys: string[]): T {
  let value = payload;
  for (let depth = 0; depth < 5; depth += 1) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) break;
    const nestedKey = keys.find((key) => value[key] && typeof value[key] === 'object');
    if (nestedKey) value = value[nestedKey];
    else if (value.data && typeof value.data === 'object' && !Array.isArray(value.data)) value = value.data;
    else break;
  }
  return value as T;
}

function scopeParams(mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }, writing = false) {
  const params = new URLSearchParams();
  const tenantId = owner.tenantId?.trim();
  const companyId = owner.companyId?.trim();
  const unitUuid = owner.unitUuid?.trim();

  if (mode === 'TENANT') {
    if (!tenantId || companyId || unitUuid) throw new Error('Scope tenant customer tidak valid.');
    params.set('tenant_id', tenantId);
    return params;
  }
  if (!companyId) throw new Error('Identitas company belum tersedia.');
  if (mode === 'UNIT' && !unitUuid) throw new Error('Unit usaha belum dipilih.');
  if (writing && !unitUuid) throw new Error('Pilih unit usaha untuk menyimpan customer company.');
  params.set('company_id', companyId);
  if (unitUuid) params.set('unit_uuid', unitUuid);
  return params;
}

function normalizeCustomer(row: any): Customer {
  return {
    ...row,
    id: String(row?.id ?? ''),
    name: String(row?.name ?? row?.customer_name ?? ''),
    phone: String(row?.phone ?? row?.no_hp ?? ''),
    email: row?.email ?? null,
    customer_type_id: row?.customer_type_id ?? row?.customer_type?.id ?? null,
    credit_limit: Number(row?.credit_limit ?? row?.customer_type?.credit_limit ?? 0),
    document_urls: Array.isArray(row?.document_urls) ? row.document_urls : [],
    is_active: row?.is_active !== false,
    is_default: row?.is_default === true,
  };
}

export async function getCustomers(params: CustomerQuery): Promise<Customer[]> {
  const mode = params.mode;
  const tenantId = params.tenantId ?? (mode === 'TENANT' ? params.contextUuid : null);
  const unitUuid = params.unitUuid ?? (mode === 'UNIT' ? params.contextUuid : null);
  const query = scopeParams(mode, { tenantId, companyId: params.companyId, unitUuid });
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (typeof params.isActive === 'boolean') query.set('is_active', String(params.isActive));
  const payload = await apiRequest<any>(`${CUSTOMER_API}?${query.toString()}`, params.token);
  return rowsOf(payload).map(normalizeCustomer).filter((item) => item.id && item.name);
}

export async function getCustomer(token: string, id: string, mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }): Promise<Customer> {
  if (!id.trim()) throw new Error('ID customer tidak valid.');
  const query = scopeParams(mode, owner);
  const payload = await apiRequest<any>(`${CUSTOMER_API}/${encodeURIComponent(id)}?${query.toString()}`, token);
  return normalizeCustomer(entityOf<any>(payload, ['customer']));
}

export async function getCustomerTypes(token: string, owner: { mode: CustomerMode; tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }): Promise<CustomerTypeOption[]> {
  const query = scopeParams(owner.mode, owner);
  const payload = await apiRequest<any>(`${CUSTOMER_TYPE_API}?${query.toString()}`, token);
  return rowsOf(payload).map((row): CustomerTypeOption => ({
    id: String(row?.id ?? ''), name: String(row?.name ?? ''), code: row?.code ?? null,
    description: row?.description ?? null, default_discount: Number(row?.default_discount ?? 0),
    credit_limit: Number(row?.credit_limit ?? 0), payment_term: Number(row?.payment_term ?? 0),
    is_active: row?.is_active !== false, unit_uuid: row?.unit_uuid ?? null,
  })).filter((item) => item.id && item.name);
}

function preparePayload(mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }, values: CustomerSavePayload) {
  scopeParams(mode, owner, true);
  const body = {
    ...values,
    tenant_id: mode === 'TENANT' ? owner.tenantId : null,
    company_id: mode === 'TENANT' ? null : owner.companyId,
    unit_uuid: mode === 'TENANT' ? null : owner.unitUuid,
    name: values.name.trim(), phone: values.phone.trim(),
    code: values.code?.trim().toUpperCase() || undefined,
    legal_name: values.legal_name?.trim() || undefined,
    email: values.email?.trim() || undefined,
    address: values.address?.trim() || undefined,
    customer_type_id: values.customer_type_id?.trim() || undefined,
    anggota_id: values.anggota_id?.trim() || undefined,
    npwp: values.npwp?.trim() || undefined, nib: values.nib?.trim() || undefined,
    pic_name: values.pic_name?.trim() || undefined, pic_phone: values.pic_phone?.trim() || undefined,
    bank_name: values.bank_name?.trim() || undefined, bank_account: values.bank_account?.trim() || undefined,
    bank_account_name: values.bank_account_name?.trim() || undefined,
    notes: values.notes?.trim() || undefined, source: values.source?.trim() || 'manual',
    document_urls: Array.isArray(values.document_urls) ? values.document_urls : [], tags: values.tags ?? null,
  };
  if (!body.name) throw new Error('Nama customer wajib diisi.');
  if (!body.phone) throw new Error('Nomor HP wajib diisi.');
  if (!body.customer_type_id) throw new Error('Customer Type wajib dipilih.');
  return body;
}

export async function createCustomer(token: string, mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }, values: CustomerSavePayload): Promise<Customer> {
  const body = preparePayload(mode, owner, values);
  return normalizeCustomer(entityOf<any>(await apiRequest<any>(CUSTOMER_API, token, { method: 'POST', body: JSON.stringify(body) }), ['customer']));
}

export async function updateCustomer(token: string, id: string, mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }, values: CustomerSavePayload): Promise<Customer> {
  if (!id.trim()) throw new Error('ID customer tidak valid.');
  const body = preparePayload(mode, owner, values);
  return normalizeCustomer(entityOf<any>(await apiRequest<any>(CUSTOMER_API, token, { method: 'PUT', body: JSON.stringify({ ...body, id }) }), ['customer']));
}

export async function toggleCustomer(token: string, id: string, mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }, isActive: boolean): Promise<Customer> {
  const query = scopeParams(mode, owner);
  const payload = await apiRequest<any>(`${CUSTOMER_API}/${encodeURIComponent(id)}/toggle?${query}`, token, { method: 'PATCH', body: JSON.stringify({ is_active: isActive }) });
  return normalizeCustomer(entityOf<any>(payload, ['customer']));
}

export async function deleteCustomer(token: string, id: string, mode: CustomerMode, owner: { tenantId?: string | null; companyId?: string | null; unitUuid?: string | null }): Promise<void> {
  const query = scopeParams(mode, owner);
  await apiRequest(`${CUSTOMER_API}/${encodeURIComponent(id)}?${query}`, token, { method: 'DELETE' });
}

export type { Customer, CustomerFormValues, CustomerListParams, CustomerMode, CustomerSavePayload, CustomerTypeOption, CustomerUnit } from '../types/customer.types';
