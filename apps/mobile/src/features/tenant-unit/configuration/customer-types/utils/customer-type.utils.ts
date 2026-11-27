import type { CustomerTypeDraft, CustomerTypeRecord } from '../types/customer-type.types';
const number = (value: unknown) => { const result = Number(value ?? 0); return Number.isFinite(result) ? result : 0; };
export function normalizeCustomerType(row: any): CustomerTypeRecord {
  const unit = row?.unit ?? null;
  const activeValue = row?.is_active ?? row?.isActive;
  const isActive = activeValue == null ? true : activeValue === true || activeValue === 1 || activeValue === '1' || activeValue === 'true';
  return { id: String(row?.id ?? row?.uuid ?? ''), name: String(row?.name ?? ''), code: String(row?.code ?? ''), description: String(row?.description ?? ''), defaultDiscount: number(row?.default_discount ?? row?.defaultDiscount), creditLimit: number(row?.credit_limit ?? row?.creditLimit), paymentTerm: number(row?.payment_term ?? row?.paymentTerm), isActive, tenantId: row?.tenant_id ?? row?.tenantId ?? null, companyId: row?.company_id ?? row?.companyId ?? null, unitUuid: row?.unit_uuid ?? row?.unitUuid ?? unit?.id ?? null, unitName: unit?.nama_unit ?? unit?.name ?? null, unitCode: unit?.kode_unit ?? unit?.code ?? null };
}
export function draftFromCustomerType(record?: CustomerTypeRecord | null): CustomerTypeDraft {
  return record ? { name: record.name, code: record.code, description: record.description, defaultDiscount: String(record.defaultDiscount || ''), creditLimit: String(record.creditLimit || ''), paymentTerm: String(record.paymentTerm || ''), isActive: record.isActive } : { name: '', code: '', description: '', defaultDiscount: '', creditLimit: '', paymentTerm: '', isActive: true };
}
export function parseCustomerTypeNumber(value: string, decimal = false) {
  const cleaned = decimal ? value.replace(/[^\d.,]/g, '').replace(',', '.') : value.replace(/\D/g, '');
  const parsed = Number(cleaned || 0);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}
export function formatCustomerTypeCurrency(value: number) { return `Rp ${Math.max(0, value).toLocaleString('id-ID', { maximumFractionDigits: 0 })}`; }
