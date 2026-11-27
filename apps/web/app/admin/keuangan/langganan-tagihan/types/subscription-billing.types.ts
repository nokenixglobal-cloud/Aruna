import type { OnboardingInvoiceSnapshot } from "../../pajak-ppn/types/tax-ledger.types";

export type BillingTab = "invoices" | "subscriptions";
export type InvoiceStatus = "PAID" | "UNPAID" | "OVERDUE" | "FAILED" | "CANCELLED";
export type SubscriptionStatus = "ACTIVE" | "INACTIVE" | "DUE_SOON" | "OVERDUE" | "UNBILLED";

export interface BillingInvoice {
  id: string;
  invoice_no: string;
  user_id?: string | null;
  system_company_id?: string | null;
  payer_name?: string | null;
  payer_email?: string | null;
  source_type: string;
  amount: number | string;
  invoice_status: string;
  billing_status: InvoiceStatus;
  created_at: string;
  paid_at?: string | null;
  payment_deadline_at?: string | null;
  invoice_available: boolean;
  company_data?: Record<string, unknown>;
  tenant_data?: Record<string, unknown>;
  unit_usaha_data?: Record<string, unknown>;
  pricing_data?: Record<string, unknown>;
  issuer_data?: Record<string, unknown>;
  subtotal?: number | string;
  tax_amount?: number | string;
  total?: number | string;
  snapshot_paid_at?: string | null;
}

export interface InvoiceSummary {
  invoice_count: number;
  paid_count: number;
  unpaid_count: number;
  overdue_count: number;
  outstanding_amount: number;
  paid_this_month: number;
}

export interface BillingSubscription {
  subscription_id: string;
  entity_type: "COMPANY" | "UNIT" | "TENANT" | "ADDON";
  user_id?: string | null;
  customer_name: string;
  item_name: string;
  billing_cycle?: string | null;
  started_at?: string | null;
  amount?: number | string | null;
  due_at?: string | null;
  is_active: boolean;
  created_at: string;
  amount_from_current_price: boolean;
  parent_name?: string | null;
  owner_name?: string | null;
  owner_email?: string | null;
  billing_status: SubscriptionStatus;
  monthly_value: number | string;
}

export interface SubscriptionSummary {
  subscription_count: number;
  active_count: number;
  attention_count: number;
  monthly_recurring_value: number;
}

export interface BillingFilters {
  search: string;
  status: string;
  sourceType: string;
}

export interface SubscriptionFilters {
  search: string;
  status: string;
  entityType: string;
}

export type BillingInvoiceSnapshot = OnboardingInvoiceSnapshot & {
  payment_status?: string | null;
  payment_deadline_at?: string | null;
};
