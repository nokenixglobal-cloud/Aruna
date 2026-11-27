//=========================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\utils\companyIdentity.utils.ts
//=========================================================================================
import type { CompanyIdentity, CompanyIdentityForm } from "../types/companyIdentity.types";

export const EMPTY_COMPANY_IDENTITY_FORM: CompanyIdentityForm = {
  company_name: "",
  company_type_kode: "",
  tagline: "",
  company_email: "",
  no_telp: "",
  company_address: "",
  postal_code: "",
  provinsi_id: "",
  kabupaten_id: "",
  kecamatan_id: "",
  desa_id: "",
  website: "",
  instagram: "",
  facebook: "",
  tiktok: "",
};

export function toCompanyIdentityForm(company: CompanyIdentity): CompanyIdentityForm {
  return {
    company_name: company.company_name || "",
    company_type_kode: company.company_type_kode || "",
    tagline: company.tagline || "",
    company_email: company.company_email || "",
    no_telp: company.no_telp || "",
    company_address: company.company_address || "",
    postal_code: company.postal_code || "",
    provinsi_id: company.provinsi_id || "",
    kabupaten_id: company.kabupaten_id || "",
    kecamatan_id: company.kecamatan_id || "",
    desa_id: company.desa_id || "",
    website: company.website || "",
    instagram: company.instagram || "",
    facebook: company.facebook || "",
    tiktok: company.tiktok || "",
  };
}

export function getCompanyIdentityCompletion(company: CompanyIdentity | null) {
  if (!company) return { completed: 0, total: 10, percent: 0, missing: 10 };
  const checks = [
    Boolean(company.company_name?.trim()),
    Boolean(company.company_type_kode?.trim()),
    Boolean(company.company_logo?.trim()),
    Boolean(company.company_address?.trim()),
    Boolean(/^\d{5}$/.test(String(company.postal_code ?? "").trim())),
    Boolean(company.provinsi_id),
    Boolean(company.kabupaten_id),
    Boolean(company.company_email?.trim()),
    Boolean(company.no_telp?.trim()),
    Boolean(company.tagline?.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return { completed, total: checks.length, percent: Math.round((completed / checks.length) * 100), missing: checks.length - completed };
}

export function resolveCompanyLogo(value: string | null | undefined) {
  if (!value?.trim()) return "";
  const media = value.trim();
  if (/^https?:\/\//i.test(media)) return media;
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const origin = api.replace(/\/api\/?$/, "").replace(/\/$/, "");
  return `${origin}${media.startsWith("/") ? "" : "/uploads/company-logo/"}${media}`;
}
