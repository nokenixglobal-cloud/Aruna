//==================================================================================
//apps\mobile\src\features\tenant-unit\transactions\constants\transaction-options.ts
//==================================================================================
import type { TransactionPaymentMethod, TransactionStatus } from '../types/transaction.types';

export const TRANSACTION_STATUSES: { label: string; value: TransactionStatus | 'all' }[] = [
  { value: 'all', label: 'Semua status' }, { value: 'draft', label: 'Draft' }, { value: 'waiting_payment', label: 'Menunggu pembayaran' },
  { value: 'paid', label: 'Dibayar' }, { value: 'completed', label: 'Selesai' }, { value: 'cancelled', label: 'Dibatalkan' },
];
export const PAYMENT_METHODS: { label: string; value: TransactionPaymentMethod | 'all' }[] = [
  { value: 'all', label: 'Semua metode' }, { value: 'CASH', label: 'Tunai' }, { value: 'QRIS', label: 'QRIS' },
  { value: 'BANK_TRANSFER', label: 'Transfer bank' }, { value: 'E-WALLET', label: 'E-Wallet' },
  { value: 'DEBIT', label: 'Debit' }, { value: 'CREDIT', label: 'Kredit' }, { value: 'GIRO', label: 'Giro' }, { value: 'CHEQUE', label: 'Cheque' },
];
