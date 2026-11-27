//===========================================================================================
//apps\web\app\dashboard\(company)\company-profile\unit-usaha\services\companyUnit.service.ts
//===========================================================================================

import type { CompanyUnit } from "../types/companyUnit.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const API_ORIGIN = API.replace(/\/api\/?$/, "").replace(/\/$/, "");

function resolveUnitMediaUrl(value: unknown, folder: "unit-logo" | "unit-banner") {
  if (typeof value !== "string" || !value.trim()) return "";
  const media = value.trim();
  if (/^https?:\/\//i.test(media)) return media;
  if (media.startsWith("/")) return `${API_ORIGIN}${media}`;
  if (media.startsWith("uploads/")) return `${API_ORIGIN}/${media}`;
  return `${API_ORIGIN}/uploads/${folder}/${media}`;
}

async function readPayload(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Permintaan unit usaha gagal.");
  return payload?.data ?? payload;
}

export async function fetchCompanyUnit(id: string): Promise<CompanyUnit> {
  const response = await fetch(`${API}/company-units/${encodeURIComponent(id)}`, {
    credentials: "include", cache: "no-store",
  });
  const unit = await readPayload(response);
  if (!unit) throw new Error("Data unit usaha tidak ditemukan.");
  return unit as CompanyUnit;
}

export async function fetchCompanyUnits() {
  const response = await fetch(`${API}/core/company/me`, { credentials: "include", cache: "no-store" });
  const data = await readPayload(response);
  return Array.isArray(data?.units)
    ? (data.units as CompanyUnit[]).map((unit) => ({
        ...unit,
        unit_logo: resolveUnitMediaUrl(unit.unit_logo, "unit-logo"),
        banner: resolveUnitMediaUrl(unit.banner, "unit-banner"),
      }))
    : [];
}

export async function updateCompanyUnit(id: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API}/company-units/${encodeURIComponent(id)}`, {
    method: "PUT", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return readPayload(response);
}

export async function uploadCompanyUnitMedia(id: string, file: File, type: "logo" | "banner") {
  const body = new FormData();
  body.append("file", file);
  body.append("type", type);
  const response = await fetch(`${API}/company-units/${encodeURIComponent(id)}/upload-media`, {
    method: "POST", credentials: "include", body,
  });
  return readPayload(response);
}
