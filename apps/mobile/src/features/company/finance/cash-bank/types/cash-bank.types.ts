export type CashBankAccount = { id: string; name: string; type: 'KAS' | 'BANK'; balance: number };
export type CashLedgerEntry = { id: string; posting_date: string; source_type?: string; source_reference?: string; description?: string; amount_in: number; amount_out: number; dc_flag?: string };
export type CashTransferValues = { transfer_date: string; from_account_id: string; to_account_id: string; amount: string; description: string };
