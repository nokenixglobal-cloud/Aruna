//========================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\types\payment.types.ts
//========================================================================

export type PaymentOption = {
  id: string;
  type: string;
  name: string;
  description?: string;
  accountCode?: string;
  bankName?: string;
  accountHolderName?: string;
  account_name?: string;
  account_code?: string;
  bank_name?: string;
  account_holder_name?: string;
};

export type PaymentSelection = { method: string; bank: string };
export type VirtualAccountDetails = { vaNumber?: string; total?: number; invoice_id?: string };
export type QrisDetails = { qris_url?: string; invoice_id?: string };

