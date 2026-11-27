//===============================================================
//apps\mobile\src\features\setup-awal\shared\types\setup.types.ts
//===============================================================

export type BillingPeriod = 'monthly' | 'yearly';
export type SetupOption = { id: string | number; nama?: string; name?: string; [key: string]: any };
export type BusinessUnitDraft = { nama_unit: string; alamat_unit: string };
export type CompanyIdentityDraft = { companyName: string; companyType: string; address: string; npwp: string; nib: string };

export type OnboardingDraft = {
  step1_company?: CompanyIdentityDraft;
  step2_bidang_usaha?: string[];
  step2_billing_period?: BillingPeriod;
  step3_units?: Record<string, BusinessUnitDraft[]>;
  step4_addons?: string[];
  subscription_billing_period?: BillingPeriod;
  step4_pricing?: Record<string, any>;
  [key: string]: any;
};

export const EMPTY_COMPANY_IDENTITY: CompanyIdentityDraft = {
  companyName: '', companyType: '', address: '', npwp: '', nib: '',
};

export const createEmptyBusinessUnit = (): BusinessUnitDraft => ({ nama_unit: '', alamat_unit: '' });

export function unwrapSetupList(value: any): any[] {
  return Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
}
