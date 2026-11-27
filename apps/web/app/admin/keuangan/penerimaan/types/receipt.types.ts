export interface SystemReceipt {
  id: string;
  transaction_id?: string | null;
  source_type?: string | null;
  source_reference?: string | null;
  source_owner_id?: string | null;
  description?: string | null;
  posting_date?: string | null;
  created_at: string;
  amount: number | string;
  currency_code?: string | null;
  system_company_id: string;
  account_id?: string | null;
  account_name?: string | null;
  account_code?: string | null;
  account_type?: string | null;
  payment_method?: string | null;
  transaction_reference?: string | null;
  invoice_id?: string | null;
  invoice_no?: string | null;
  invoice_status?: string | null;
  paid_at?: string | null;
  payer_name?: string | null;
  payer_email?: string | null;
  invoice_source_type?: string | null;
  invoice_available: boolean;
  payment_session_id?: string | null;
}

export interface ReceiptSummary {
  receipt_count: number;
  total_amount: number;
  amount_this_month: number;
  subscription_receipt_count: number;
  marketplace_receipt_count: number;
}

export interface ReceiptPagination {
  page: number;
  page_size: number;
  total: number;
  page_count: number;
}

export interface ReceiptFilters {
  search: string;
  sourceType: string;
  dateFrom: string;
  dateTo: string;
}
