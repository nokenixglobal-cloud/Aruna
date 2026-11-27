export type IncomeSourceKind = "MANUAL" | "OPERATIONAL" | "RECEIVABLE";

export type IncomeRecord = {
  id: string;
  source_id: string;
  income_date: string;
  type_name: string;
  category_name: string;
  description?: string | null;
  reference_no?: string | null;
  amount: number | string;
  account_name?: string | null;
  payment_method?: string | null;
  source_kind: IncomeSourceKind;
  source_label: string;
  company_unit_id?: string | null;
  company_unit_name?: string | null;
  source_type?: string | null;
};

export type IncomeCategory = {
  id: string;
  name: string;
  is_active?: boolean;
  isActive?: boolean;
  types?: Array<{
    id: string;
    name: string;
    is_active?: boolean;
    isActive?: boolean;
  }>;
};

export type IncomeOption = { value: string; label: string };

export type ManualIncomePayload = {
  income_date: string;
  cash_account_id: string;
  category_id: string;
  type_id: string;
  amount: number;
  payment_method?: string;
  reference_no?: string;
  description?: string;
};
