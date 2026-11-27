//======================================================================
// apps\web\app\admin\konfigurasi\role-permissions\types\rolePermissions.types.ts
//======================================================================


/* ===========================================================
 * ROLE
 * =========================================================== */

export interface RoleOption {
  id: string;
  name: string;
  description?: string;
  level?: string;
  scope?: string;
  is_active?: boolean;
}


/* ===========================================================
 * ROLE PERMISSION SUMMARY
 *
 * Digunakan pada halaman utama Role Permission.
 *
 * Contoh:
 *
 * Super Admin
 * 42 permissions
 * 15 features
 * 100% configured
 * =========================================================== */

export interface RolePermissionSummary {
  role_id: string;
  role_name: string;
  description: string | null;
  level: string | null;
  scope_id: string | null;
  scope: string | null;
  scope_description: string | null;
  is_active: boolean;
  total_permissions: number;
  assigned_permissions: number;
  unassigned_permissions: number;
  total_features: number;
  configured_features: number;
  configuration_percentage: number;
}


/* ===========================================================
 * PERMISSION
 * =========================================================== */

import type { PermissionAction } from "../../permission-actions";
export type { PermissionAction } from "../../permission-actions";
export interface PermissionActionItem {
  id: number;
  action: PermissionAction;
  is_active: boolean;
}


/* ===========================================================
 * FEATURE
 * =========================================================== */

export interface PermissionFeature {
  feature_key: string;
  label: string;

  /*
   * Level menu dari core.menus.
   *
   * Contoh:
   * 0
   * 1
   * 2
   */

  level: number;
  actions: PermissionActionItem[];
  children?: PermissionFeature[];
}


/* ===========================================================
 * GROUP
 * =========================================================== */

export interface PermissionGroup {
  parent_key: string;
  parent_label: string;
  /*
   * Level menu.
   *
   * Contoh:
   * 0 = Modul
   * 1 = Menu
   * 2 = Sub Menu
   */

  level: number;
  /*
   * Nama level dari core.menu_levels.
   *
   * Contoh:
   * "Modul"
   * "Menu"
   * "Sub Menu"
   */

  level_name: string;

  /*
   * Permission yang dimiliki langsung
   * oleh parent menu.
   */

  actions: PermissionActionItem[];

  /*
   * Child menu.
   */

  children: PermissionFeature[];

}


/* ===========================================================
 * ROLE PERMISSION
 * =========================================================== */

export interface RolePermission {
  id: number;
  role_id: string;
  permission_id: number;
}


/* ===========================================================
 * FILTER
 * =========================================================== */

export interface RolePermissionFilter {
  search: string;
  roleId: string;
}


/* ===========================================================
 * STATISTICS
 * =========================================================== */

export interface RolePermissionStatistics {
  totalPermissions: number;
  assignedPermissions: number;
  unassignedPermissions: number;
  totalFeatures: number;
}
