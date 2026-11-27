//================================================
//apps\web\app\admin\approvals\[id]\types\types.ts
//================================================

import type { ApprovalDetailResponse } from "@/shared/base-features/approvals-center/legacy/types/approval.types";

export type TenantApplication = {
  id: string;
  store_name: string;
  slug: string;
  address: string;
  bidang_usaha_id?: string | null;
  bidang_usaha_name?: string | null;
  provinsi_name?: string;
  kabupaten_name?: string;
  provinsi_id: string;
  kabupaten_id: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  full_name: string;
  nik: string;
  birth_date: string;
  identity_address: string;
  ktp_photo_url: string | null;
  selfie_photo_url: string | null;
  email?: string;
  user_phone?: string | null;
  status: string;
  submitted_at: string;
  rejection_reason?: string | null;
  billing_cycle?: string | null;
  subscription_amount?: number | string | null;
};

export type CompanySetupApproval = ApprovalDetailResponse;

export type AdminApprovalDetail =
  | { kind: "tenant"; application: TenantApplication }
  | { kind: "company"; detail: CompanySetupApproval }
  | { kind: "company_verification"; detail: CompanySetupApproval }
  | { kind: "other"; detail: ApprovalDetailResponse };
