//============================================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\utils\cash-account.utils.ts
//============================================================================================
import type { BankPaymentChannel, CashAccountDraft, CashAccountRecord, CashAccountType } from '../types/cash-account.types';

export const ACCOUNT_TYPE_OPTIONS: Array<{ label: string; value: CashAccountType }> = [
  { label: 'Kas', value: 'KAS' },
  { label: 'Bank', value: 'BANK' },
  { label: 'E-Wallet', value: 'E-WALLET' },
];

export const PAYMENT_CHANNEL_OPTIONS: Array<{ label: string; value: BankPaymentChannel; description: string }> = [
  { value: 'QRIS', label: 'QRIS', description: 'Pembayaran melalui QRIS.' },
  { value: 'VA', label: 'Virtual Account', description: 'Pembayaran melalui nomor virtual account.' },
  { value: 'DEBIT', label: 'Kartu Debit', description: 'Pembayaran menggunakan kartu debit.' },
  { value: 'CREDIT', label: 'Kartu Kredit', description: 'Pembayaran menggunakan kartu kredit.' },
  { value: 'GIRO', label: 'Giro', description: 'Pembayaran menggunakan rekening giro.' },
  { value: 'CHEQUE', label: 'Cek', description: 'Pembayaran menggunakan cek.' },
];

export const EWALLET_PROVIDER_OPTIONS = [
  { value: 'OVO', label: 'OVO' }, { value: 'GOPAY', label: 'GoPay' }, { value: 'DANA', label: 'DANA' },
  { value: 'SHOPEEPAY', label: 'ShopeePay' }, { value: 'LINKAJA', label: 'LinkAja' }, { value: 'LAINNYA', label: 'Lainnya' },
];

export const EMPTY_CASH_ACCOUNT: CashAccountDraft = {
  accountName: '', accountCode: '', accountType: 'KAS', provider: '', bankName: '', accountNumber: '',
  accountHolderName: '', description: '', bankLogo: null, paymentChannels: [],
};

export function normalizeCashAccountRows(response: unknown): CashAccountRecord[] {
  const payload = response as any;
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.items) ? payload.items : [];
  return rows.map((row: any) => ({
    id: String(row?.id ?? row?.uuid ?? ''),
    accountName: String(row?.account_name ?? row?.accountName ?? ''),
    accountCode: String(row?.account_code ?? row?.accountCode ?? ''),
    accountType: (row?.account_type ?? row?.accountType ?? 'KAS') as CashAccountType,
    provider: String(row?.provider ?? ''),
    bankName: String(row?.bank_name ?? row?.bankName ?? ''),
    accountNumber: String(row?.account_number ?? row?.accountNumber ?? ''),
    accountHolderName: String(row?.account_holder_name ?? row?.accountHolderName ?? ''),
    description: String(row?.description ?? ''),
    bankLogo: row?.bank_logo ?? row?.bankLogo ?? null,
    isActive: row?.is_active ?? row?.isActive ?? true,
    paymentChannels: Array.isArray(row?.payment_channels)
      ? row.payment_channels.map((item: any) => item?.payment_channel ?? item?.paymentChannel ?? item).filter(Boolean)
      : Array.isArray(row?.paymentChannels) ? row.paymentChannels : [],
  }));
}

export function cashAccountDraftFromRecord(record: CashAccountRecord): CashAccountDraft {
  return {
    accountName: record.accountName, accountCode: record.accountCode, accountType: record.accountType, provider: record.provider,
    bankName: record.bankName, accountNumber: record.accountNumber, accountHolderName: record.accountHolderName,
    description: record.description, bankLogo: record.bankLogo, paymentChannels: [...record.paymentChannels],
  };
}

export function accountTypeLabel(type: CashAccountType) {
  return ACCOUNT_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
}
