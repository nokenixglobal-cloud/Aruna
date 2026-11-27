//==================================================================================
//apps\mobile\src\features\tenant-unit\transactions\services\transactions.service.ts
//==================================================================================
import { apiRequest } from '@/lib/api';
import type { Transaction, TransactionsMode } from '../types/transaction.types';
import { mapTransactions } from '../utils/transaction.utils';

function extractSingle(payload: any) {
  if (Array.isArray(payload)) return payload[0] ?? null;
  if (Array.isArray(payload?.data)) return payload.data[0] ?? null;
  if (Array.isArray(payload?.transactions)) return payload.transactions[0] ?? null;
  if (Array.isArray(payload?.items)) return payload.items[0] ?? null;
  return payload?.transaction ?? payload?.data?.transaction ?? payload?.data ?? payload ?? null;
}

export async function getTransactions(token: string, contextUuid: string, mode: TransactionsMode): Promise<Transaction[]> {
  if (!contextUuid.trim()) throw new Error('Konteks transaksi tidak ditemukan.');
  const query = new URLSearchParams();
  if (mode === 'TENANT') query.set('tenant_id', contextUuid);
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';
  const payload = await apiRequest<any>(`/seller/${encodeURIComponent(contextUuid)}/sales${suffix}`, token);
  return mapTransactions(payload);
}

export async function getTransaction(token: string, contextUuid: string, mode: TransactionsMode, transactionId: string): Promise<Transaction | null> {
  if (!contextUuid.trim() || !transactionId.trim()) return null;
  const query = new URLSearchParams();
  if (mode === 'TENANT') query.set('tenant_id', contextUuid);
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';
  const payload = await apiRequest<any>(`/seller/${encodeURIComponent(contextUuid)}/sales/${encodeURIComponent(transactionId)}${suffix}`, token);
  const transaction = extractSingle(payload);
  return transaction ? mapTransactions([transaction])[0] ?? null : null;
}
