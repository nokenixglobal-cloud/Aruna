//======================================================
// apps\web\shared\base-features\cash-accounts\types\cash-account.types.ts
//======================================================

/* =====================================================
   ACCOUNT TYPE
===================================================== */

export type AccountType =
  | "KAS"
  | "BANK"
  | "E-WALLET";


/* =====================================================
   BANK PAYMENT CHANNEL
===================================================== */

export type BankPaymentChannel =
  | "QRIS"
  | "VA"
  | "DEBIT"
  | "CREDIT"
  | "GIRO"
  | "CHEQUE";

/* =====================================================
   CASH ACCOUNT
===================================================== */

export interface CashAccount {
  id: string;

  companyId?: string | null;
  tenantId?: string | null;

  accountName: string;
  accountCode?: string;
  accountType: AccountType;
  provider?: string;
  paymentChannels?: BankPaymentChannel[];
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;

  description?: string;
  bankLogo?: string | null;

  isActive: boolean;

  /**
   * Hanya digunakan pada mode COMPANY.
   * Tenant tidak memiliki relasi Unit Usaha.
   */
  unitUuids?: string[];
}


/* =====================================================
   FORM
===================================================== */

export interface CashAccountFormData {
  accountName: string;
  accountCode: string;
  accountType: AccountType;
  paymentChannels: BankPaymentChannel[];
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  provider?: string;
  description: string;
  bankLogo?: string | null;

  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids: string[];
}


/* =====================================================
   CREATE
===================================================== */

export interface CreateCashAccountPayload {
  accountName: string;
  accountCode?: string;
  accountType: AccountType;
  provider?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;

  description?: string;
  bankLogo?: string | null;

  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids?: string[];
}


/* =====================================================
   UPDATE
===================================================== */

export interface UpdateCashAccountPayload {
  accountName?: string;
  accountCode?: string;
  accountType?: AccountType;
  provider?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;

  description?: string;
  bankLogo?: string | null;

  isActive?: boolean;

  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids?: string[];
}


/* =====================================================
   PAGE MODE
===================================================== */

export type CashAccountMode =
  | "COMPANY"
  | "TENANT"
  | "SYSTEM";


/* =====================================================
   PAGE PROPS
===================================================== */

export interface CashAccountsPageProps {
  mode: CashAccountMode;

  /**
   * Opsional untuk kebutuhan navigasi/context.
   * Scope utama tetap ditentukan oleh mode + auth context.
   */
  companyId?: string;
  tenantId?: string;
}