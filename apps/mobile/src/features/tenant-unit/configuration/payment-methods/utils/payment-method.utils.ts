import type { PaymentMethodRecord, PaymentMethodTypeOption } from '../types/payment-method.types';
export function normalizePaymentMethod(row: any): PaymentMethodRecord {
  const active = row?.is_active ?? row?.isActive;
  return { id: String(row?.id ?? row?.uuid ?? ''), name: String(row?.name ?? ''), type: String(row?.type ?? ''), description: String(row?.description ?? ''), isActive: active == null ? true : active === true || active === 1 || active === '1' || active === 'true', tenantId: row?.tenant_id ?? row?.tenantId ?? null, companyId: row?.company_id ?? row?.companyId ?? null, unitUuids: Array.isArray(row?.unit_uuids ?? row?.unitUuids) ? (row?.unit_uuids ?? row?.unitUuids).map(String) : [] };
}
export function normalizePaymentMethodTypes(value: any): PaymentMethodTypeOption[] {
  const data = value?.data ?? value?.items ?? value;
  const rows = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
  return rows.map((item: any) => ({ value: String(item?.value ?? item?.code ?? ''), label: String(item?.label ?? item?.name ?? item?.value ?? item?.code ?? '') })).filter((item: PaymentMethodTypeOption) => item.value && item.label);
}
