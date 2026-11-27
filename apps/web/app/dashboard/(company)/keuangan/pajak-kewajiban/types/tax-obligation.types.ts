export type TaxObligationStatus = 'OPEN' | 'OVERDUE' | 'PAID';

export interface TaxObligationRecord {
  id: string;
  tax_type_id: string;
  period: string;
  due_date?: string | null;
  reference_no?: string | null;
  tax_base: number;
  amount: number;
  amount_paid: number;
  outstanding_amount: number;
  source_type: 'MANUAL' | 'OPERATIONAL';
  description?: string | null;
  status: TaxObligationStatus;
  tax_code: string;
  tax_category: string;
  tax_type: string;
  tax_name: string;
  tax_rate: number;
}

export interface OperationalSalesTaxRecord {
  source_id: string;
  order_number: string | number;
  transaction_date: string;
  order_status: string;
  payment_status?: string | null;
  customer_name?: string | null;
  transaction_amount: number;
  tax_amount: number;
  unit_uuid: string;
  unit_name: string;
}

export interface TaxPaymentRecord {
  id: string;
  payment_date: string;
  amount: number;
  reference_no?: string | null;
  description?: string | null;
  account_code?: string | null;
  account_name?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
}

export interface TaxObligationForm {
  tax_type_id: string;
  period: string;
  due_date: string;
  reference_no: string;
  tax_base: string;
  amount: string;
  description: string;
}

export interface TaxPaymentForm {
  cash_account_id: string;
  payment_date: string;
  amount: string;
  reference_no: string;
  description: string;
}
