//===========================================================
//apps\web\app\admin\dashboard\types\admin-dashboard.types.ts
//===========================================================
export interface DashboardCount {
  total: number;
  active: number;
  inactive: number;
  awaiting_approval: number;
}

export interface DashboardBusinesses {
  tenants: number;
  active_tenants: number;
  companies: number;
  active_companies: number;
  units: number;
  active_units: number;
}

export interface DashboardOnboarding {
  waiting_total: number;
  waiting_companies: number;
  waiting_tenants: number;
  company_verification: number;
  company_activation: number;
  tenant_verification: number;
  tenant_activation: number;
}

export interface DashboardScopeContext {
  is_super_admin: boolean;
  scope_level: "GLOBAL" | "PROVINCE" | "KABUPATEN" | string;
  provinsi_id: string | null;
  provinsi_name: string | null;
  kabupaten_id: string | null;
  kabupaten_name: string | null;
  can_filter_region: boolean;
  financial_visible: boolean;
}

export interface DashboardRegionOption {
  id: string;
  name: string;
}

export interface DashboardFilters {
  provinsiId: string;
  kabupatenId: string;
}

export interface DashboardBilling {
  invoice_total: number;
  paid_invoices: number;
  unpaid_invoices: number;
  outstanding_amount: number;
  receipts_total: number;
  receipts_this_month: number;
  receipt_count: number;
}

export interface DashboardTrendItem {
  month: string;
  amount: number;
  receipt_count: number;
}

export interface DashboardUserTrendItem {
  month: string;
  total: number;
}

export interface DashboardBreakdownItem {
  name: string;
  total: number;
}

export interface AdminDashboardOverview {
  generated_at: string;
  context: DashboardScopeContext;
  users: DashboardCount;
  businesses: DashboardBusinesses;
  onboarding: DashboardOnboarding;
  billing: DashboardBilling;
  revenue_trend: DashboardTrendItem[];
  user_trend: DashboardUserTrendItem[];
  company_types: DashboardBreakdownItem[];
  business_fields: DashboardBreakdownItem[];
}
