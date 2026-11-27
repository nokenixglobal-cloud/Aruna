import axios from '@/lib/axios';
import type { EquityItem } from '../types/equity.types';

function normalizeEquity(item: any): EquityItem {
  return {
    id: String(item.id),
    partyId: item.party_id ?? item.partyId ?? undefined,
    partyName: item.party_name ?? item.partyName ?? undefined,
    partyType: item.party_type ?? item.partyType ?? undefined,
    cashAccountId: item.account_id ?? item.cash_account_id ?? item.cashAccountId ?? undefined,
    cashAccountName: item.cash_account_name ?? item.cashAccountName ?? undefined,
    bankName: item.bank_name ?? item.bankName ?? undefined,
    accountHolderName: item.account_holder_name ?? item.accountHolderName ?? undefined,
    cashAccountNumber: item.account_number ?? item.accountNumber ?? undefined,
    sourceType: item.source_type ?? item.sourceType,
    amountIn: Number(item.amount_in ?? item.amountIn ?? item.amount ?? 0),
    transactionDate: item.transaction_date ?? item.transactionDate ?? '',
    description: item.description ?? undefined,
    isReversed: Boolean(item.is_reversed ?? item.isReversed),
    reversalDescription: item.reversal_description ?? item.reversalDescription ?? undefined,
    isLocked: Boolean(item.is_locked ?? item.isLocked),
  };
}

export async function getEquityTransactions(): Promise<EquityItem[]> {
  const response = await axios.get('/company/accounting/equity-transactions');
  const payload = response.data;
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];
  return rows.map(normalizeEquity);
}

export async function correctCompanyEquityTransaction(id: string, payload: { party_id: string | null; description: string | null }) {
  const response = await axios.patch(`/company/accounting/equity-transactions/${id}`, payload);
  return response.data;
}

export async function cancelCompanyEquityTransaction(id: string, reason: string) {
  const response = await axios.post(`/company/accounting/equity-transactions/${id}/cancel`, { reason });
  return response.data;
}
