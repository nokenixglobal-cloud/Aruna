//======================================================================
// apps/web/app/admin/users/services/users.service.ts
//======================================================================

import type { RegionOption, UserRow } from "../types/users.types";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

/* ===========================================================
 * GET USERS
 * =========================================================== */

export async function getUsers(): Promise<UserRow[]> {
  const res = await fetch(`${API}/admin/core/users`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    const responseBody = await res.json().catch(() => null);
    const apiMessage = Array.isArray(responseBody?.message)
      ? responseBody.message.join(", ")
      : responseBody?.message;
    throw new Error(
      apiMessage
        ? `Gagal memuat data user (${res.status}): ${apiMessage}`
        : `Gagal memuat data user (HTTP ${res.status}).`,
    );
  }

  const json = await res.json().catch(() => null);
  if (!json || !Array.isArray(json.data)) {
    throw new Error("Format respons daftar user dari API tidak sesuai.");
  }

  return json.data.map((row: Record<string, unknown>) => ({
        ...row,
        id: String(row.id ?? ""),
        nama: String(row.nama ?? ""),
        email: String(row.email ?? ""),
        role: String(row.role ?? ""),
        status_aktif: Number(row.status_aktif ?? 0),
        created_at: String(row.created_at ?? row.tanggal_daftar ?? ""),
      })) as UserRow[];
}

export async function getUserKabupatenOptions(): Promise<RegionOption[]> {
  const response = await fetch(`${API}/admin/core/users/regions/kabupaten`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : payload?.message;
    throw new Error(message || "Gagal memuat daftar kota/kabupaten.");
  }
  const rows = Array.isArray(payload) ? payload : payload?.data;
  return Array.isArray(rows) ? rows : [];
}

/* ===========================================================
 * TOGGLE USER
 * =========================================================== */

export async function toggleUser(
  id: string,
  active: boolean
) {
  const res = await fetch(
    `${API}/admin/core/users/${id}/toggle`,
    {
      method: "PATCH",

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        is_active: !active,
      }),
    }
  );

  if (!res.ok) {
    throw new Error(
      "Gagal mengubah status user."
    );
  }

  return res.json();
}

export async function getUserDetail(id: string) {
  const res = await fetch(`${API}/admin/core/users/${encodeURIComponent(id)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(res.status === 404 ? "Data user tidak ditemukan." : "Gagal memuat detail user.");
  }

  const json = await res.json();
  if (!json?.data?.user) throw new Error("Data user tidak ditemukan.");
  return json.data;
}
