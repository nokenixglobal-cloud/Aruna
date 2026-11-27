//======================================================================
// apps/web/app/admin/tenants-company/services/tenantsCompany.service.ts
//======================================================================

import type {
  TenantCompany,
} from "../types/tenantsCompany.types";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

/* ===========================================================
 * GET TENANT COMPANY
 * =========================================================== */

export async function getTenantsCompany(): Promise<
  TenantCompany[]
> {
  const res = await fetch(
    `${API}/admin/tenant-company`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const payload = await res.json().catch(() => null);
    throw new Error(payload?.message || "Gagal memuat data tenant company.");
  }

  const json = await res.json();

  const rows = Array.isArray(json.data)
    ? json.data
    : [];

  return rows.map(normalizeTenantCompany);
}

/* ===========================================================
 * NORMALIZE
 * =========================================================== */

function normalizeTenantCompany(
  row: any
): TenantCompany {

  let status: TenantCompany["status"] =
    "Menunggu Approval";

  if (row.status === "Aktif" || row.status === "Tidak Aktif" || row.status === "Menunggu Approval") {
    status = row.status;
  } else if (row.is_approved === false) {
    status = "Menunggu Approval";
  } else if (row.status_aktif !== undefined && row.status_aktif !== null) {
    status = Number(row.status_aktif) === 1 ? "Aktif" : "Tidak Aktif";
  } else if (row.is_approved === true) {
    status = "Aktif";
  }

  return {

    id: String(row.id ?? ""),

    nama_perusahaan:
      row.nama_perusahaan ??
      row.company_name ??
      "-",

    company_type: row.company_type ?? "",

    alamat_perusahaan:
      row.alamat_perusahaan ??
      row.address ??
      "",

    bidang_usaha: row.bidang_usaha ?? row.business_type ?? "",

    jumlah_unit:
      Number(
        row.jumlah_unit ??
        row.total_unit ??
        0
      ),

    email: row.email ?? row.email_perusahaan ?? row.email_pemilik ?? "",
    email_perusahaan: row.email_perusahaan ?? "",
    email_pemilik: row.email_pemilik ?? "",
    no_hp_pemilik: row.no_hp_pemilik ?? "",
    telepon_perusahaan: row.telepon_perusahaan ?? "",
    nama_pemilik: row.nama_pemilik ?? "",
    company_logo: row.company_logo ?? "",
    tagline: row.tagline ?? "",
    kabupaten_id: row.kabupaten_id ?? null,
    kabupaten: row.kabupaten ?? null,
    provinsi_id: row.provinsi_id ?? null,
    provinsi: row.provinsi ?? null,
    kecamatan: row.kecamatan ?? null,
    desa: row.desa ?? null,
    postal_code: row.postal_code ?? null,
    owner_user_id: row.owner_user_id ?? undefined,
    units: Array.isArray(row.units) ? row.units : [],
    status_aktif: row.status_aktif ?? null,
    is_active: row.is_active ?? null,
    deactivated_at: row.deactivated_at ?? null,
    jumlah_unit_aktif: Number(row.jumlah_unit_aktif ?? 0),
    deletion_eligible: Boolean(row.deletion_eligible),
    subscription_billing_cycle: row.subscription_billing_cycle ?? null,
    subscription_started_at: row.subscription_started_at ?? null,
    subscription_amount: row.subscription_amount ?? null,
    amount_from_current_price: Boolean(row.amount_from_current_price),
    payment_due_at: row.payment_due_at ?? null,

    status,

    is_approved:
      Boolean(
        row.is_approved
      ),

    created_at:
      row.created_at ??
      "",
  };

}

export async function getTenantCompanyDetail(id: string): Promise<TenantCompany> {
  const response = await fetch(`${API}/admin/tenant-company/${encodeURIComponent(id)}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.data) {
    throw new Error(payload?.message || "Gagal memuat detail tenant company.");
  }
  return normalizeTenantCompany(payload.data);
}

export async function setTenantCompanyStatus(id: string, isActive: boolean): Promise<{ id: string; is_active: boolean; deactivated_at: string | null }> {
  const response = await fetch(`${API}/admin/tenant-company/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_active: isActive }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || "Status tenant company gagal diperbarui.");
  }
  return payload.data;
}

export async function deleteTenantCompany(id: string): Promise<void> {
  const response = await fetch(`${API}/admin/tenant-company/${encodeURIComponent(id)}`, {
    method: "DELETE",
    credentials: "include",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || "Company gagal dihapus permanen.");
  }
}

export async function getKabupatenOptions(): Promise<Array<{ id: string; name: string }>> {
  const response = await fetch(`${API}/admin/tenant-company/regions/kabupaten`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Gagal memuat daftar kota/kabupaten.");
  const rows = Array.isArray(payload) ? payload : payload?.data;
  return Array.isArray(rows) ? rows : [];
}
