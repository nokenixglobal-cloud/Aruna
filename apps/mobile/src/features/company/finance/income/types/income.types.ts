export type IncomeRecord = {
  id: string;
  income_date: string;
  type_name?: string;
  category_name?: string;
  description?: string;
  reference_no?: string;
  amount: number;
  account_name?: string;
  payment_method?: string;
};

export type IncomeAccount = { id: string; name: string };
export type IncomeOption = { id: string; name: string; code?: string };
export type IncomeCategory = IncomeOption & { types: IncomeOption[] };
export type IncomeFormValues = { income_date: string; cash_account_id: string; category_id: string; type_id: string; amount: string; payment_method: string; reference_no: string; description: string };
