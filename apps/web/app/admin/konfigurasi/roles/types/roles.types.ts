//===============================================================
// apps\web\app\admin\konfigurasi\roles\types\roles.types.ts
//===============================================================


// =============================================================
// ROLE STATUS
// =============================================================

export type RoleStatus =
  | "all"
  | "active"
  | "inactive";


// =============================================================
// ROLE SCOPE
// =============================================================

export interface RoleScope {

  id: string;

  /**
   * Identifier stabil untuk kebutuhan sistem.
   *
   * Contoh:
   * COMPANY
   * TENANT
   * UNIT
   *
   * Code tidak bergantung pada nama scope.
   */
  code: string;

  /**
   * Nama yang ditampilkan di UI.
   *
   * Contoh:
   * Company
   * Tenant
   * Unit
   */
  name: string;

  description?: string | null;

  is_active: boolean;

  created_at: string;

  updated_at?: string;
}


// =============================================================
// ROLE ROW
// =============================================================

export interface RoleRow {

  id: string;

  name: string;

  description?: string | null;

  scope_id: string;

  scope?: RoleScope | null;

  is_active: boolean;

  created_at: string;

  updated_at?: string;
}


// =============================================================
// ROLE FORM
// =============================================================

export interface RoleFormData {

  name: string;

  description: string;

  scope_id: string;

  is_active: boolean;
}


// =============================================================
// SCOPE FORM
// =============================================================

export interface RoleScopeFormData {

  /**
   * Identifier sistem.
   *
   * Wajib saat create.
   * Tidak boleh diubah saat edit.
   */
  code: string;

  /**
   * Nama tampilan scope.
   */
  name: string;

  description: string;

  is_active: boolean;
}


// =============================================================
// FILTER
// =============================================================

export interface RolesFilter {

  scope_id: string;

  status: RoleStatus;
}


// =============================================================
// STATISTICS
// =============================================================

export interface RolesStatistics {

  total: number;

  active: number;

  scopes: number;

  active_scopes: number;
}


// =============================================================
// SCOPE GROUP
// =============================================================

export interface RoleScopeGroup {

  scope: RoleScope;

  roles: RoleRow[];
}