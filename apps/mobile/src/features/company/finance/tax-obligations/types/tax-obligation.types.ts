export type TaxObligationStatus = 'OPEN' | 'OVERDUE' | 'PAID';
export type TaxObligationRecord = {
  id: string; tax_type_id: string; period: string; due_date?: string | null; reference_no?: string | null;
  tax_base: number; amount: number; amount_paid: number; outstanding_amount: number;
  source_type: 'MANUAL' | 'OPERATIONAL'; description?: string | null; status: TaxObligationStatus;
  tax_code: string; tax_category: string; tax_type: string; tax_name: string; tax_rate: number;
};
export type TaxTypeOption = { id: string; code: string; category: string; type: string; name: string; rate: number; is_active: boolean };
export type TaxObligationForm = { tax_type_id: string; period: string; due_date: string; reference_no: string; tax_base: string; amount: string; description: string };
export type TaxPaymentForm = { cash_account_id: string; payment_date: string; amount: string; reference_no: string; description: string };
