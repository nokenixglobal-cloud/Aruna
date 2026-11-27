export type LifecycleSettingKey =
  | "payment_expiry_days"
  | "tenant_payment_expiry_days"
  | "company_payment_grace_days"
  | "unit_payment_grace_days"
  | "tenant_payment_grace_days"
  | "addon_payment_grace_days"
  | "inactive_company_retention_months"
  | "inactive_unit_retention_months"
  | "inactive_tenant_retention_months"
  | "inactive_addon_retention_months";

export type LifecycleSettings = {
  payment_expiry_days: number | null;
  tenant_payment_expiry_days: number | null;
  company_payment_grace_days: number | null;
  unit_payment_grace_days: number | null;
  tenant_payment_grace_days: number | null;
  addon_payment_grace_days: number | null;
  inactive_company_retention_months: number | null;
  inactive_unit_retention_months: number | null;
  inactive_tenant_retention_months: number | null;
  inactive_addon_retention_months: number | null;
  updated_at: string | null;
};

export type LifecycleSettingsResponse = LifecycleSettings | null;
