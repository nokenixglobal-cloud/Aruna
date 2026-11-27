export type CompanyAddon = {
  id: string;
  company_id: string;
  company_name: string;
  company_type: string | null;
  company_is_active: boolean;
  responsible_user_id: string | null;
  responsible_user_name: string | null;
  responsible_user_email: string | null;
  responsible_user_phone: string | null;
  addon_module_id: string;
  addon_code: string;
  addon_name: string;
  addon_description: string | null;
  subscription_billing_cycle: string | null;
  subscription_started_at: string | null;
  subscription_amount: number | string | null;
  current_master_price: number | string | null;
  amount_from_current_price: boolean;
  payment_due_at: string | null;
  is_active: boolean;
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
  deletion_eligible: boolean;
  can_delete_permanently: boolean;
};

export type CompanyAddonFilter = { search: string; status: "all" | "active" | "inactive" };
