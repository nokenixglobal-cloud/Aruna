//===============================================================
//apps\web\app\admin\keuangan\pajak-ppn\types\tax-ledger.types.ts
//===============================================================
export type TaxLedgerStatus = "OPEN" | "PARTIAL" | "SETTLED";

export interface TaxPaymentRecord {
  id: string;
  payment_date: string;
  amount: number | string;
  billing_code?: string | null;
  ntpn?: string | null;
  reference_no?: string | null;
  receipt_url?: string | null;
  notes?: string | null;
  created_at?: string;
  recorded_by?: string | null;
}

export interface TaxObligation {
  id: string;
  invoice_id: string;
  invoice_no: string;
  user_id?: string | null;
  payer_name?: string | null;
  payer_email?: string | null;
  source_type: string;
  tax_type_id?: string | null;
  tax_code: string;
  tax_name: string;
  tax_rate: number | string;
  period_start: string;
  tax_base: number | string;
  amount: number | string;
  amount_paid: number | string;
  outstanding: number | string;
  status: TaxLedgerStatus;
  invoice_paid_at?: string | null;
  invoice_status?: string | null;
  invoice_available?: boolean;
  created_at?: string;
  payments?: TaxPaymentRecord[];
}

export interface TaxLedgerSummary {
  obligation_count: number;
  total_tax: number;
  total_paid: number;
  outstanding: number;
  settled_count: number;
  open_count: number;
}

export interface TaxLedgerFilter {
  period: string;
  status: string;
  search: string;
}

export interface TaxPaymentForm {
  payment_date: string;
  amount: string;
  billing_code: string;
  ntpn: string;
  reference_no: string;
  receipt_url: string;
  notes: string;
}

export interface OnboardingInvoiceSnapshot {
  invoice_no: string;
  source_type?: string;
  payer_name?: string | null;
  payer_email?: string | null;
  company_data: Record<string, any>;
  tenant_data?: Record<string, any>;
  unit_usaha_data: Record<string, any>;
  pricing_data: Record<string, any>;
  issuer_data: Record<string, any>;
  subtotal: number | string;
  tax_amount: number | string;
  total: number | string;
  paid_at?: string | null;
  payment_status?: string | null;
  payment_deadline_at?: string | null;
}
