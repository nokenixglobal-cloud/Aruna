export type FundRequestStatus = 'draft' | 'submitted' | 'pending' | 'review' | 'approved' | 'rejected' | 'paid' | 'cancelled' | string;

export type FundRequest = {
  id: string;
  request_number?: string | null;
  budget_id?: string | null;
  budget_item_id?: string | null;
  budget_name?: string | null;
  amount: number;
  needed_date?: string | null;
  description?: string | null;
  invoice_number?: string | null;
  receiver_name?: string | null;
  receiver_phone?: string | null;
  payment_method?: 'cash' | 'transfer' | string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;
  attachment?: string | null;
  attachment_url?: string | null;
  status: FundRequestStatus;
  created_at?: string | null;
  updated_at?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  rejection_reason?: string | null;
  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  budget_amount?: number | null;
  realization_total?: number | null;
  requester_name?: string | null;
  expense_record_id?: string | null;
};

export type FundRequestBudgetItem = {
  id: string;
  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_category_description?: string | null;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  expense_type_description?: string | null;
  budget_amount?: number | null;
  realization_total?: number | null;
  note?: string | null;
};
export type FundRequestAllocation = { id: string; name: string; company_unit_uuid?: string | null; items: FundRequestBudgetItem[] };
export type FundRequestBudget = { id: string; name: string; period_year?: number | null; period_month?: number | null; status: string; total_budget?: number | null; allocations: FundRequestAllocation[] };
export type ApprovalLimit = { id: string; jabatan_id: string; jabatan_name: string; nominal: number; is_active: boolean; jabatan_level?: number | null; keterangan?: string | null };
export type FundRequestTaxType = { id: string; code: string; category: 'PPN' | 'PPh'; type: string; rate: number; name: string; description?: string | null; isActive: boolean };

export type FundRequestFormValues = {
  amount: string;
  description: string;
  invoice_number: string;
  receiver_name: string;
  receiver_phone: string;
  payment_method: 'cash' | 'transfer';
  bank_name: string;
  bank_account: string;
  bank_account_name: string;
  use_tax: boolean;
  tax_type_id: string;
};
