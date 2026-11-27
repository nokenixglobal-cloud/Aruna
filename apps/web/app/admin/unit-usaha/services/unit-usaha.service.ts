//=====================================================================
// apps/web/app/admin/unit-usaha/services/unit-usaha.service.ts
//=====================================================================

import {
  UnitUsaha,
  UnitUsahaDetail,
  UnitUsahaResponse,
  UnitUsahaStatistics,
} from "../types/unit-usaha.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

/**
 * ==========================================================
 * GET ALL UNIT USAHA
 * ==========================================================
 */
export async function getUnitUsaha(): Promise<UnitUsaha[]> {
  const res = await fetch(`${API}/admin/unit-usaha`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    const message = await res.text();

    throw new Error(
      `Gagal memuat data Unit Usaha (${res.status}) : ${message}`
    );
  }

  const json: UnitUsahaResponse = await res.json();
  return Array.isArray(json.data) ? json.data.map(normalizeUnitUsaha) : [];
}

function normalizeUnitUsaha(row: any): UnitUsaha {
  const unitIsActive = Boolean(row.unit_is_active ?? row.is_active);
  const companyIsActive = Boolean(row.company_is_active ?? true);
  const status: UnitUsaha["status"] = row.status === "Menunggu Approval"
    ? "pending"
    : unitIsActive && companyIsActive
      ? "active"
      : "inactive";

  return {
    id: String(row.id ?? row.unit_uuid ?? ""),
    company_id: row.company_id ? String(row.company_id) : undefined,
    nama_perusahaan: row.nama_perusahaan ?? row.company_name ?? "Company belum tercatat",
    bidang_usaha: row.bidang_usaha ?? "-",
    provinsi_id: row.provinsi_id ?? null,
    kabupaten_id: row.kabupaten_id ?? null,
    provinsi: row.provinsi ?? null,
    kabupaten: row.kabupaten ?? null,
    nama_unit: row.nama_unit ?? row.unit_name ?? "Unit tanpa nama",
    alamat_unit: row.alamat_unit ?? row.unit_address ?? null,
    unit_is_active: unitIsActive,
    company_is_active: companyIsActive,
    unit_deactivated_at: row.unit_deactivated_at ?? row.deactivated_at ?? null,
    deletion_eligible: Boolean(row.deletion_eligible),
    subscription_billing_cycle: row.subscription_billing_cycle ?? null,
    subscription_started_at: row.subscription_started_at ?? null,
    subscription_amount: row.subscription_amount ?? null,
    amount_from_current_price: Boolean(row.amount_from_current_price),
    payment_due_at: row.payment_due_at ?? null,
    created_at: row.created_at ?? null,
    status,
  };
}

/**
 * ==========================================================
 * FILTER
 * ==========================================================
 */
export function filterUnitUsaha(
  data: UnitUsaha[],
  search: string,
  bidangUsaha: string,
  status: "all" | "active" | "inactive",
  kabupatenId: string,
): UnitUsaha[] {
  let result = [...data];

  if (search.trim()) {
    const keyword = search.toLowerCase();

    result = result.filter((item) => {
      return (
        item.nama_unit?.toLowerCase().includes(keyword) ||
        item.nama_perusahaan?.toLowerCase().includes(keyword) ||
        item.alamat_unit?.toLowerCase().includes(keyword)
      );
    });
  }

  if (bidangUsaha !== "all") {
    result = result.filter(
      (item) => item.bidang_usaha === bidangUsaha
    );
  }

  if (status !== "all") {
    result = result.filter((item) => item.status === status);
  }

  if (kabupatenId) {
    result = result.filter((item) => item.kabupaten_id === kabupatenId);
  }

  return result;
}

export async function getUnitKabupatenOptions(): Promise<Array<{ id: string; name: string }>> {
  const response = await fetch(`${API}/admin/unit-usaha/regions/kabupaten`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Gagal memuat daftar kota/kabupaten.");
  const rows = Array.isArray(payload) ? payload : payload?.data;
  return Array.isArray(rows) ? rows : [];
}

/**
 * ==========================================================
 * BIDANG USAHA LIST
 * ==========================================================
 */
export function getBidangUsahaList(
  data: UnitUsaha[]
): string[] {
  return Array.from(
    new Set(
      data
        .map((item) => item.bidang_usaha)
        .filter(Boolean)
    )
  ).sort();
}

/**
 * ==========================================================
 * STATISTICS
 * ==========================================================
 */
export function getUnitUsahaStatistics(
  data: UnitUsaha[]
): UnitUsahaStatistics {
  const total = data.length;

  const active = data.filter(
    (item) => item.status === "active"
  ).length;

  const inactive = data.filter((item) => item.status === "inactive").length;
  const companies = new Set(data.map((item) => item.company_id).filter(Boolean)).size;

  return {
    total,
    active,
    inactive,
    companies,
  };
}

export async function getUnitUsahaDetail(id: string): Promise<UnitUsahaDetail> {
  const response = await fetch(`${API}/admin/unit-usaha/${encodeURIComponent(id)}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  const row = payload?.data ?? payload;
  if (!response.ok || !row) throw new Error(payload?.message || "Gagal memuat detail unit usaha.");
  return {
    ...normalizeUnitUsaha({
      ...row,
      id: row.unit_uuid ?? row.id,
      nama_unit: row.unit_name ?? row.nama_unit,
      alamat_unit: row.unit_address ?? row.alamat_unit,
      unit_is_active: row.is_active ?? row.unit_is_active,
      unit_deactivated_at: row.deactivated_at ?? row.unit_deactivated_at,
      nama_perusahaan: row.company_name ?? row.nama_perusahaan,
      subscription_billing_cycle: row.resolved_subscription_billing_cycle ?? row.subscription_billing_cycle,
      subscription_started_at: row.resolved_subscription_started_at ?? row.subscription_started_at,
      subscription_amount: row.resolved_subscription_amount ?? row.subscription_amount,
      payment_due_at: row.resolved_payment_due_at ?? row.payment_due_at,
    }),
    ...row,
    company_name: row.company_name ?? null,
    company_type_kode: row.company_type_kode ?? null,
    company_email: row.company_email ?? null,
    company_phone: row.company_phone ?? null,
    company_owner_name: row.company_owner_name ?? null,
    company_owner_email: row.company_owner_email ?? null,
    company_owner_phone: row.company_owner_phone ?? null,
    unit_user_name: row.unit_user_name ?? null,
    unit_user_email: row.unit_user_email ?? null,
    unit_user_phone: row.unit_user_phone ?? null,
    unit_logo: row.unit_logo ?? row.logo_unit ?? row.logo_url ?? row.logo ?? null,
    tagline: row.tagline ?? row.unit_tagline ?? null,
    updated_at: row.updated_at ?? null,
    bidang_usaha: Array.isArray(row.bidang_usaha) ? row.bidang_usaha.join(", ") : row.bidang_usaha,
    subscription_billing_cycle: row.resolved_subscription_billing_cycle ?? row.subscription_billing_cycle ?? null,
    subscription_started_at: row.resolved_subscription_started_at ?? row.subscription_started_at ?? null,
    subscription_amount: row.resolved_subscription_amount ?? row.subscription_amount ?? null,
    payment_due_at: row.resolved_payment_due_at ?? row.payment_due_at ?? null,
  };
}

export async function setUnitUsahaStatus(id: string, isActive: boolean): Promise<void> {
  const response = await fetch(`${API}/admin/unit-usaha/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Status unit usaha gagal diperbarui.");
}

export async function deleteUnitUsaha(id: string): Promise<void> {
  const response = await fetch(`${API}/admin/unit-usaha/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Unit usaha gagal dihapus permanen.");
}
