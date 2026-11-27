export type ExpenseSource = 'request' | 'direct';

export type ExpenseRecord = {
  id: string;
  date?: string | null;
  amount?: number | string | null;
  description?: string | null;
  reference_no?: string | null;
  expense_type_name?: string | null;
  expense_category_name?: string | null;
  cash_account_name?: string | null;
  payment_method_name?: string | null;
  remaining_budget?: number | string | null;
  status?: string | null;
  vendor?: string | null;
};

export type ExpenseCategorySummary = { name: string; total: number };
export type ExpenseSummary = { total: number; categories: ExpenseCategorySummary[] };

export type ApprovedFundRequest = {
  id: string;
  budget_id?: string | null;
  budget_item_id?: string | null;
  allocation_id?: string | null;
  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  amount?: number | string | null;
  description?: string | null;
  invoice_number?: string | null;
  receiver_name?: string | null;
  payment_method?: string | null;
  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;
  status?: string | null;
  needed_date?: string | null;
};

export type ExpenseCashAccount = { id: string; name: string; accountName?: string; account_name?: string };
export type ExpensePaymentMethod = { id?: string; code: string; name: string };

export type ExpenseBudgetItem = {
  id?: string;
  expense_category_id?: string | null;
  expense_category_name?: string | null;
  expense_type_id?: string | null;
  expense_type_name?: string | null;
  budget_amount?: number | string | null;
  realization_total?: number | string | null;
  note?: string | null;
};

export type ExpenseBudgetAllocation = { id: string; name: string; items?: ExpenseBudgetItem[] };
export type ExpenseBudget = { id: string; status?: string; allocations?: ExpenseBudgetAllocation[] };

export type ExpenseFormValues = {
  date: string;
  cash_account_id: string;
  payment_method_code: string;
  description: string;
  reference_no: string;
  amount: string;
};

export type ExpenseSelectOption = { label: string; value: string; description?: string };
