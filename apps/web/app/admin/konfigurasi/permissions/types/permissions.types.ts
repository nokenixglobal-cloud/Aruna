//======================================================================
// apps\web\app\admin\konfigurasi\permissions\types\permissions.types.ts
//======================================================================

/* ===========================================================
 * ACTION
 * =========================================================== */

import type { PermissionAction } from "../../permission-actions";
export type { PermissionAction } from "../../permission-actions";

/* ===========================================================
 * ACTION ROW
 * =========================================================== */

export interface PermissionActionRow {
  id: number;
  action: PermissionAction;
  is_active: boolean;
}

/* ===========================================================
 * FEATURE NODE
 * =========================================================== */

export interface PermissionFeature {
  feature_key: string;
  label: string;
  level: number | null;
  level_name: string;
  actions: PermissionActionRow[];
  children?: PermissionFeature[];
}

/* ===========================================================
 * PARENT GROUP
 * =========================================================== */

export interface PermissionGroup {
  parent_key: string;
  parent_label: string;
  level: number | null;
  level_name: string;
  actions: PermissionActionRow[];
  children: PermissionFeature[];
}

/* ===========================================================
 * FORM
 *
 * Satu form mengatur seluruh action sekaligus.
 * =========================================================== */

export interface PermissionFormData {
  feature_key: string;
  actions: PermissionAction[];
}

/* ===========================================================
 * STATISTICS
 * =========================================================== */

export interface PermissionStatistics {
  total: number;
  active: number;
  inactive: number;
  features: number;
}
