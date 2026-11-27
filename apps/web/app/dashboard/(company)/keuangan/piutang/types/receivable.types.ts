export type ReceivableOrigin = 'MANUAL' | 'OPERATIONAL';
export type ReceivableStatus = 'OPEN' | 'OVERDUE' | 'PAID';

export interface ReceivableRecord {
  id: string;
  source_id: string;
  origin: ReceivableOrigin;
  customer_name: string;
  reference_no?: string | null;
  source_label: string;
  transaction_date: string;
  due_date?: string | null;
  amount: number;
  amount_paid: number;
  outstanding_amount: number;
  status: ReceivableStatus;
  unit_name?: string | null;
  description?: string | null;
}

export interface ReceivableForm {
  customer_name: string;
  source_label: string;
  reference_no: string;
  transaction_date: string;
  due_date: string;
  amount: string;
  description: string;
}

export interface ReceivablePaymentForm {
  cash_account_id: string;
  payment_date: string;
  amount: string;
  reference_no: string;
  description: string;
}

export interface ReceivablePaymentRecord {
  id: string;
  payment_date: string;
  amount: number;
  reference_no?: string | null;
  description?: string | null;
  cash_account_id?: string | null;
  account_code?: string | null;
  account_name?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
}
