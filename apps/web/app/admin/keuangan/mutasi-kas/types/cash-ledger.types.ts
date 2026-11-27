export interface SystemCashAccount {
  id: string;
  account_name: string;
  account_code?: string | null;
  account_type: string;
  bank_name?: string | null;
  bank_logo?: string | null;
  bankLogo?: string | null;
  account_number?: string | null;
  accountNumber?: string | null;
  bank_account?: string | null;
  bank_account_number?: string | null;
  account_holder_name?: string | null;
  description?: string | null;
  is_active: boolean;
  total_in: number | string;
  total_out: number | string;
  balance: number | string;
}

export interface SystemAccountSummary {
  account_count: number;
  active_count: number;
  total_balance: number;
}

export interface SystemLedgerEntry {
  id: string;
  account_id: string;
  account_name?: string | null;
  account_code?: string | null;
  account_type?: string | null;
  source_type?: string | null;
  source_reference?: string | null;
  description?: string | null;
  amount_in: number | string;
  amount_out: number | string;
  currency_code?: string | null;
  posting_date?: string | null;
  created_at: string;
  transaction_id?: string | null;
  source_owner_id?: string | null;
  recorded_by?: string | null;
  direction: "IN" | "OUT";
}

export interface CreateManualLedgerEntryInput {
  account_id: string;
  direction: "IN" | "OUT";
  posting_date: string;
  amount: number;
  source_reference?: string;
  description: string;
}

export interface SystemLedgerSummary {
  entry_count: number;
  amount_in: number;
  amount_out: number;
}

export interface LedgerPagination {
  page: number;
  page_size: number;
  total: number;
  page_count: number;
}

export interface LedgerFilters {
  accountId: string;
  direction: string;
  search: string;
  dateFrom: string;
  dateTo: string;
}
