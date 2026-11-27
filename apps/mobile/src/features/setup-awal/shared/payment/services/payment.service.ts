//============================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\services\payment.service.ts
//============================================================================

import { apiRequest } from '@/lib/api';
import { loadOnboardingDraft } from '@/lib/auth-flow-storage';
import { unwrapSetupList, type OnboardingDraft } from '../../types/setup.types';
import type { PaymentOption, QrisDetails, VirtualAccountDetails } from '../types/payment.types';

export function isTenantSetupDraft(draft: OnboardingDraft | null | undefined) {
  // Company draft data takes precedence over a stale Tenant mode saved by an
  // earlier onboarding attempt on this device.
  if (draft?.step1_company) return false;
  return draft?.setup_type === 'tenant' && Boolean(draft.tenant_application);
}

export async function fetchPublicPaymentOptions(): Promise<{ accounts: PaymentOption[]; methods: PaymentOption[] }> {
  const [accountData, methodData] = await Promise.all([
    apiRequest<any>('/company/accounting/public/cash-accounts'),
    apiRequest<any>('/company/accounting/public/payment-methods'),
  ]);
  const accounts = unwrapSetupList(accountData).filter((item: any) => item.is_active ?? item.isActive ?? true).map((item: any) => ({
    ...item,
    id: String(item.id),
    accountCode: item.account_code ?? item.accountCode,
    name: item.account_name ?? item.accountName,
    bankName: item.bank_name ?? item.bankName,
    accountHolderName: item.account_holder_name ?? item.accountHolderName,
  }));
  const methods = unwrapSetupList(methodData).filter((item: any) => (item.is_active ?? item.isActive ?? true) && (item.is_public ?? item.isPublic ?? false)).map((item: any) => ({
    ...item,
    id: String(item.id),
    type: item.type,
    name: item.name || item.type,
  }));
  return { accounts, methods };
}

export async function submitCompanySetup(token: string, draft: OnboardingDraft, method: string, bank: string) {
  await apiRequest('/system/setup-awal/start', token, { method: 'POST' });
  const form = new FormData();
  const company = draft.step1_company!;
  form.append('company', JSON.stringify({ nama_perusahaan: company.companyName, bentuk_usaha: company.companyType, alamat: company.address, npwp: company.npwp, nib: company.nib }));
  form.append('unit_usaha', JSON.stringify(draft.step3_units));
  form.append('pricing', JSON.stringify(draft.step4_pricing));
  form.append('payment_meta', JSON.stringify({ method, bank: bank || null }));
  return apiRequest('/system/setup-awal/submit', token, { method: 'POST', body: form });
}

export function submitTenantSetup(token: string, application: Record<string, any>) {
  return apiRequest('/tenant/onboarding/prepare-payment', token, {
    method: 'POST',
    body: JSON.stringify(application),
  });
}

export async function getPaymentCompletionPath() {
  const draft = await loadOnboardingDraft();
  return isTenantSetupDraft(draft)
    ? '/setup-awal/tenant-waiting-approval'
    : '/setup-awal/waiting-approval';
}

export function fetchVirtualAccount(token: string, bankCode?: string, bankAccountId?: string) {
  const params = new URLSearchParams();
  if (bankCode) params.set('bank', bankCode);
  if (bankAccountId) params.set('accountId', bankAccountId);
  const serialized = params.toString();
  const query = serialized ? `?${serialized}` : '';
  return apiRequest<VirtualAccountDetails>(`/system/billing/va${query}`, token);
}

export function checkVirtualAccountPayment(token: string, invoiceId?: string) {
  const query = invoiceId ? `?invoiceId=${encodeURIComponent(invoiceId)}` : '';
  return apiRequest<{ paid?: boolean }>(`/system/billing/va/status${query}`, token);
}

export function createQrisPayment(token: string, total: number) {
  return apiRequest<QrisDetails>('/system/billing/qris/create', token, { method: 'POST', body: JSON.stringify({ total }) });
}

export function checkQrisPayment(token: string, invoiceId?: string) {
  const query = invoiceId ? `?invoiceId=${encodeURIComponent(invoiceId)}` : '';
  return apiRequest<{ paid?: boolean }>(`/system/billing/qris/status${query}`, token);
}

export function confirmQrisPayment(token: string, invoiceId?: string) {
  return apiRequest('/system/billing/qris/confirm', token, { method: 'POST', body: JSON.stringify({ invoiceId }) });
}


