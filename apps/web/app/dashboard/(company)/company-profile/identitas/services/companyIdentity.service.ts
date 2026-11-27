//=============================================================================================
//apps\web\app\dashboard\(company)\company-profile\identitas\services\companyIdentity.service.ts
//=============================================================================================
import type { CompanyIdentity, CompanyIdentityForm, CompanyTypeOption } from "../types/companyIdentity.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function readData(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || "Permintaan identitas perusahaan gagal.");
  }
  return payload?.data ?? payload;
}

export async function fetchCompanyIdentity(): Promise<CompanyIdentity> {
  const response = await fetch(`${API}/core/company/identity/me`, { credentials: "include", cache: "no-store" });
  const data = await readData(response);
  if (!data?.id) throw new Error("Data perusahaan belum tersedia pada akun ini.");
  return data as CompanyIdentity;
}

export async function updateCompanyIdentity(payload: CompanyIdentityForm): Promise<CompanyIdentity> {
  const response = await fetch(`${API}/core/company/identity/me`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return readData(response) as Promise<CompanyIdentity>;
}

export async function uploadCompanyIdentityLogo(companyId: string, file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API}/upload/company/${encodeURIComponent(companyId)}`, {
    method: "POST",
    credentials: "include",
    body,
  });
  const data = await readData(response);
  return String(data?.url || data?.filename || "");
}

export async function fetchCompanyTypeOptions(): Promise<CompanyTypeOption[]> {
  const response = await fetch(`${API}/master/public/company-types`, { credentials: "include", cache: "no-store" });
  const data = await readData(response);
  const items = Array.isArray(data) ? data : [];
  return items
    .filter((item: any) => item?.kode && item?.nama)
    .map((item: any) => ({ value: String(item.kode), label: String(item.nama) }));
}
