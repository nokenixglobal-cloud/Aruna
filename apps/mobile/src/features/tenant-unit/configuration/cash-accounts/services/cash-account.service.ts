//============================================================================
//
//============================================================================
import { API_ORIGIN, apiRequest } from '@/lib/api';
import type { BankPaymentChannel, CashAccountDraft, CashAccountRecord } from '../types/cash-account.types';
import { normalizeCashAccountRows } from '../utils/cash-account.utils';

const BASE = '/company/accounting/cash-accounts';

export function resolveCashAccountLogo(value?: string | null) {
  if (!value) return null;
  return /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;
}

async function getPaymentChannels(token: string, accountId: string): Promise<BankPaymentChannel[]> {
  const response = await apiRequest<any>(`${BASE}/${encodeURIComponent(accountId)}/payment-channels`, token);
  const rows = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : [];
  return rows.map((item: any) => item?.payment_channel ?? item?.paymentChannel ?? item).filter(Boolean);
}

export async function getCashAccounts(token: string, tenantId: string): Promise<CashAccountRecord[]> {
  const response = await apiRequest<any>(BASE, token);
  const payload = response as any;
  const rawRows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.items) ? payload.items : [];
  const rows = normalizeCashAccountRows(rawRows.filter((row: any) => {
    const ownerId = row?.tenant_id ?? row?.tenantId;
    return !ownerId || String(ownerId) === tenantId;
  }));
  return Promise.all(rows.map(async (account) => account.accountType === 'BANK'
    ? { ...account, paymentChannels: await getPaymentChannels(token, account.id) }
    : account));
}

function toPayload(draft: CashAccountDraft) {
  return {
    account_name: draft.accountName.trim(),
    account_code: draft.accountCode.trim() || undefined,
    account_type: draft.accountType,
    provider: draft.provider.trim() || undefined,
    bank_name: draft.bankName.trim() || undefined,
    account_number: draft.accountNumber.trim() || undefined,
    account_holder_name: draft.accountHolderName.trim() || undefined,
    description: draft.description.trim() || undefined,
    bank_logo: draft.bankLogo ?? null,
  };
}

async function savePaymentChannels(token: string, accountId: string, paymentChannels: BankPaymentChannel[]) {
  return apiRequest(`${BASE}/${encodeURIComponent(accountId)}/payment-channels`, token, {
    method: 'PUT', body: JSON.stringify({ paymentChannels }),
  });
}

export async function saveCashAccount(token: string, draft: CashAccountDraft, existing?: CashAccountRecord | null) {
  const result = await apiRequest<any>(existing ? `${BASE}/${encodeURIComponent(existing.id)}` : BASE, token, {
    method: existing ? 'PUT' : 'POST', body: JSON.stringify(toPayload(draft)),
  });
  const entity = result?.data ?? result;
  const id = String(entity?.id ?? entity?.account_id ?? existing?.id ?? '');
  if (!id) throw new Error('ID akun kas tidak ditemukan setelah disimpan.');
  if (draft.accountType === 'BANK') await savePaymentChannels(token, id, draft.paymentChannels);
}

export async function toggleCashAccount(token: string, record: CashAccountRecord) {
  return apiRequest(`${BASE}/${encodeURIComponent(record.id)}/toggle`, token, {
    method: 'POST', body: JSON.stringify({ isActive: !record.isActive }),
  });
}

export async function deleteCashAccount(token: string, record: CashAccountRecord) {
  return apiRequest(`${BASE}/${encodeURIComponent(record.id)}`, token, { method: 'DELETE' });
}

export async function uploadCashAccountLogo(token: string, file: { uri: string; name: string; mimeType?: string | null }) {
  const form = new FormData();
  form.append('file', { uri: file.uri, name: file.name, type: file.mimeType || 'image/jpeg' } as any);
  const response = await apiRequest<any>('/upload/cash', token, { method: 'POST', body: form });
  const url = response?.url ?? response?.data?.url;
  if (!url) throw new Error('URL logo tidak ditemukan setelah upload.');
  return String(url);
}
