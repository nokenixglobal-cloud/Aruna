//============================================================================
//apps\mobile\src\features\tenant-unit\configuration\cash-accounts\types\cash-account.types.ts
//============================================================================
export type CashAccountType = 'KAS' | 'BANK' | 'E-WALLET';
export type BankPaymentChannel = 'QRIS' | 'VA' | 'DEBIT' | 'CREDIT' | 'GIRO' | 'CHEQUE';

export type CashAccountRecord = {
  id: string;
  accountName: string;
  accountCode: string;
  accountType: CashAccountType;
  provider: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  description: string;
  bankLogo: string | null;
  isActive: boolean;
  paymentChannels: BankPaymentChannel[];
};

export type CashAccountDraft = Omit<CashAccountRecord, 'id' | 'isActive'>;
export type CashAccountAction = 'delete' | 'toggle';
