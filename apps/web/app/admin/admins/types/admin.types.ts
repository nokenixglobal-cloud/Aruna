export type AdminScopeLevel = "GLOBAL" | "PROVINCE" | "KABUPATEN" | "UNASSIGNED";

export type SystemAdmin = {
  id: string;
  nama?: string | null;
  email?: string | null;
  role?: string | null;
  province_id?: string | null;
  province_name?: string | null;
  admin_scope_level?: AdminScopeLevel | null;
  kabupaten_id?: string | null;
  kabupaten_name?: string | null;
  created_by_admin_id?: string | null;
  created_by_name?: string | null;
  assigned_at?: string | null;
  created_at?: string | null;
  status_aktif?: number | string | null;
};

export type CreateSystemAdminPayload = {
  nama: string;
  email: string;
  role_id: string;
  scope_level: "GLOBAL" | "PROVINCE" | "KABUPATEN";
  province_id?: string | null;
  kabupaten_id?: string | null;
};
