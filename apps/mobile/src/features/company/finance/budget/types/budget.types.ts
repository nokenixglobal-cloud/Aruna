//=====================================================================
//apps\mobile\src\features\company\finance\budget\types\budget.types.ts
//=====================================================================
export type BudgetStatus = 'draft' | 'prepared' | 'active' | 'closed' | 'revised';

export type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  status: 'open' | 'prepared' | 'closed' | string;
  label?: string | null;
};

export type BudgetItem = {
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

export type BudgetAllocation = {
  id: string;
  name: string;
  company_unit_uuid?: string | null;
  items: BudgetItem[];
};

export type Budget = {
  id: string;
  name: string;
  period_year?: number | null;
  period_month?: number | null;
  status: BudgetStatus;
  total_budget?: number | null;
  total_amount?: number | null;
  budget_amount?: number | null;
  total_realization?: number | null;
  allocations: BudgetAllocation[];
  created_at?: string | null;
};

export type ExpenseCategory = { id: string; name: string; description?: string | null };
export type ExpenseType = { id: string; name: string; description?: string | null };

export type BudgetEntity = { id: string; name: string; company_unit_uuid: string | null };
export type BudgetFormItem = {
  expense_category_id: string;
  expense_category_name: string;
  expense_type_id: string;
  expense_type_name: string;
  expense_type_description?: string | null;
  budget_amount: string;
  note: string;
};
export type BudgetFormCategory = { category_id: string; category_name: string; items: BudgetFormItem[] };
export type BudgetFormAllocation = {
  local_id: string;
  name: string;
  company_unit_uuid: string | null;
  categories: BudgetFormCategory[];
};

export type BudgetHistoryItem = {
  id: string;
  name?: string | null;
  status?: BudgetStatus;
  period_year?: number | null;
  period_month?: number | null;
  version?: number;
  is_revision?: boolean;
  total_amount?: number | null;
  total_realization?: number | null;
  created_at?: string | null;
};
