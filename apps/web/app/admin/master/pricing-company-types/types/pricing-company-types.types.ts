export type BillingCycle = "MONTHLY" | "YEARLY";

export interface CompanyType {
  id: string;
  kode: string;
  nama: string;
  description?: string | null;
  is_active: boolean;
}

export interface CompanyTypePrice {
  id: string;
  company_type_id: string;
  billing_cycle: BillingCycle;
  price: number;
  discount_rp: number;
  discount_pct: number | string;
  final_price: number;
  is_active: boolean;
}

export interface CompanyTypePricingRow {
  companyTypeId: string;
  kode: string;
  nama: string;
  description?: string | null;
  isActive: boolean;
  monthlyId?: string;
  yearlyId?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
}

export interface PricingFormValues {
  companyTypeId: string;
  monthlyPrice: number;
  yearlyPrice: number;
}

export interface PricingPayload {
  company_type_id: string;
  billing_cycle: BillingCycle;
  price: number;
}
