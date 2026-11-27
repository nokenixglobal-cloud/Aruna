import type { SystemAdmin } from "../types/admin.types";

export function formatAdminScope(row: SystemAdmin) {
  const scope = String(row.admin_scope_level ?? "UNASSIGNED").toUpperCase();
  const role = String(row.role ?? "").toUpperCase();
  if (scope === "GLOBAL") return role.includes("SUPER_ADMIN") ? "Seluruh Indonesia" : "Pusat · Lintas Wilayah";
  if (scope === "PROVINCE") return row.province_name || "Provinsi belum ditentukan";
  if (scope === "KABUPATEN") return [row.kabupaten_name, row.province_name].filter(Boolean).join(", ") || "Kabupaten/Kota belum ditentukan";
  return "Belum ditugaskan";
}

export function formatAdminScopeLevel(scope?: string | null, role?: string | null) {
  const normalized = String(scope ?? "UNASSIGNED").toUpperCase();
  if (normalized === "GLOBAL") {
    return String(role ?? "").toUpperCase().includes("SUPER_ADMIN")
      ? "Global · Super Admin"
      : "Pusat · Lintas Wilayah";
  }
  if (normalized === "PROVINCE") return "Provinsi";
  if (normalized === "KABUPATEN") return "Kabupaten/Kota";
  return "Belum ditugaskan";
}
