//======================================================================
// apps/web/app/admin/users/types/users.types.ts
//======================================================================

/* ===========================================================
 * REGION
 * =========================================================== */

export interface RegionOption {
  id: string;
  name: string;
}

/* ===========================================================
 * USER
 * =========================================================== */

export interface UserRow {
  id: string;

  nama: string;
  email: string;
  no_hp?: string;

  role: string;

  status_aktif: number;
  can_toggle_status?: boolean;

  provinsi?: string;
  kabupaten?: string;
  kecamatan?: string;
  desa?: string;
  alamat?: string;
  provinsi_id?: string | null;
  kabupaten_id?: string | null;
  kecamatan_id?: string | null;
  desa_id?: string | null;

  created_at: string;
}

/* ===========================================================
 * FILTER
 * =========================================================== */

export interface UsersFilter {
  search: string;

  role: string;
  status: string;

  provinsi: RegionOption | null;
  kabupaten: RegionOption | null;
  kecamatan: RegionOption | null;
  desa: RegionOption | null;
}

/* ===========================================================
 * STATISTICS
 * =========================================================== */

export interface UsersStatistics {
  total: number;
  active: number;
  inactive: number;
  admin: number;
}

