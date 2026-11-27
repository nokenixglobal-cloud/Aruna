export type SetupBillingPeriod = "monthly" | "yearly";
export type SetupPaymentMethod = "QRIS" | "BANK_TRANSFER" | "";

export type TenantPaymentApplication = {
  name: string;
  slug: string;
  address: string;
  provinsi_id: string | null;
  kabupaten_id: string | null;
  bidang_usaha_id: string;
  ktp_photo_url: string;
  selfie_photo_url: string;
  billing_cycle: "MONTHLY" | "YEARLY";
};

export type SetupPaymentDraft = {
  setup_type?: "tenant" | "company" | "organizer";
  step2_billing_period?: SetupBillingPeriod;
  step4_pricing?: { total?: number; [key: string]: unknown };
  tenant_application?: TenantPaymentApplication;
  [key: string]: unknown;
};
