//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\types\teamAccess.ts
//======================================================================

/* ============================================================
   PLACEMENT
============================================================ */

export type PlacementType =
  | "company"
  | "unit";


/* ============================================================
   TEAM ACCESS STATUS
============================================================ */

export type TeamAccessStatus =
  | "active"
  | "inactive"
  | "no_access";


/* ============================================================
   COMPANY ROLE
============================================================ */

/**
 * Role Company untuk Team Access.
 *
 * Sumber:
 * core.company_roles
 *
 * ID yang digunakan pada payload adalah:
 * core.company_roles.id
 */
export interface CompanyRole {
  id: string;

  company_id: string;

  jabatan_id?: string | null;

  name: string;

  description?: string | null;

  scope_id?: string | null;

  scope_code?: string | null;

  scope_name?: string | null;

  is_active?: boolean;
}


/* ============================================================
   PERMISSION
============================================================ */

export interface TeamPermission {
  id?: string;

  feature_key: string;

  action?: string;

  label?: string;

  module?: string;

  parent_key?: string;

  order_number?: number;
  scope?: "company" | "unit";
  unit_uuid?: string | null;
}


/* ============================================================
   MENU TREE
============================================================ */

export interface TeamAccessMenu {
  id: string;

  parent_id?: string | null;

  label: string;

  key?: string | null;

  route?: string | null;

  icon?: string | null;

  module?: string | null;

  level?: number;

  permission_key?: string | null;
  selection_key?: string | null;

  company_type_kode?: string | null;

  order_number?: number;

  is_base_menu?: boolean;

  is_visible?: boolean;

  description?: string | null;

  desc?: string | null;

  menu_scope?:
    | "company"
    | "unit"
    | "both"
    | "base"
    | null;

  children?: TeamAccessMenu[];
}

export interface TeamAccessUnitMenuGroup {
  unit_id: string;
  unit_name: string;
  menus: TeamAccessMenu[];
}

export interface TeamAccessPermissionConfig {
  company: string[];
  units: Array<{ unit_id: string; unit_name?: string; permission_keys: string[] }>;
}


/* ============================================================
   MANPOWER
============================================================ */

export interface TeamAccessManpower {
  id: string;

  nama: string;

  email: string;

  no_hp?: string | null;

  jabatan_id?: string | null;

  jabatan_name?: string | null;

  unit_usaha_id?: string | null;

  penempatan_type?:
    | PlacementType
    | string
    | null;

  penempatan_name?: string | null;

  status?: string | null;

  user_id?: string | null;

  created_at?: string | null;

  updated_at?: string | null;
}


/* ============================================================
   TEAM USER
============================================================ */

export interface TeamAccessUser {
  user_id: string;

  status_aktif?: number | null;

  is_admin?: boolean;

  first_login?: boolean;

  email?: string | null;

  roles?: string[];

  permissions?: TeamPermission[];
}


/* ============================================================
   TEAM MEMBER
============================================================ */

export interface TeamAccessMember {
  manpower_id: string;

  nama: string;

  email: string;

  no_hp?: string | null;

  jabatan_id?: string | null;

  jabatan_name?: string | null;

  unit_usaha_id?: string | null;

  penempatan_type?:
    | PlacementType
    | string
    | null;

  penempatan_name?: string | null;

  user_id?: string | null;

  status_aktif?: number | null;

  is_admin?: boolean;

  first_login?: boolean;

  roles?: string[];

  role_assignments?: TeamAccessRoleAssignment[];

  permissions?: TeamPermission[];

  has_account: boolean;

  has_employee_role: boolean;

  has_access: boolean;

  access_status: TeamAccessStatus;

  created_at?: string | null;

  updated_at?: string | null;
}

export interface TeamAccessRoleAssignment {
  id?: string | null;

  name: string;

  scope_code?: string | null;

  kind?: "global" | "company";
}


/* ============================================================
   TEAM ACCESS GROUP
============================================================ */

export interface TeamAccessGroup {
  id: string;

  name: string;

  placement_type: PlacementType;

  company_id: string;

  unit_id?: string | null;

  bidang_usaha_id?: string | null;

  company_type_kode?: string | null;

  members: TeamAccessMember[];

  total_members: number;

  total_with_access: number;

  total_without_access: number;
}


/* ============================================================
   DRAWER MODE
============================================================ */

export type TeamAccessDrawerMode =
  | "create"
  | "edit";


/* ============================================================
   DRAWER TARGET
============================================================ */

export interface TeamAccessDrawerTarget {
  manpower: TeamAccessMember;

  group: TeamAccessGroup;
}


/* ============================================================
   CREATE ACCESS PAYLOAD
============================================================ */

/**
 * Memberikan akses kepada akun manpower yang sudah dibuat.
 *
 * company_role_id:
 * core.company_roles.id
 */
export interface CreateTeamAccessPayload {
  manpower_id: string;

  jabatan_id?: string | null;

  company_role_id: string;

  permissions: TeamAccessPermissionConfig | string[];
}


/* ============================================================
   UPDATE ACCESS PAYLOAD
============================================================ */

export interface UpdateTeamAccessPayload {
  manpower_id: string;

  company_role_id: string;

  permissions: TeamAccessPermissionConfig | string[];

  jabatan_id?: string | null;
}


/* ============================================================
   ACCESS FORM
============================================================ */

export interface TeamAccessForm {
  manpower_id: string;

  nama: string;

  email: string;

  no_hp: string;

  jabatan_id: string;

  jabatan_name: string;

  placement_name: string;

  placement_type: PlacementType;

  company_role_id: string;

  permissions: TeamAccessPermissionConfig;
}


/* ============================================================
   LIST RESPONSE
============================================================ */

export interface TeamAccessListResponse {
  groups: TeamAccessGroup[];

  total: number;
}


/* ============================================================
   COMPANY ROLE RESPONSE
============================================================ */

export interface CompanyRoleListResponse {
  roles: CompanyRole[];

  total: number;
}


/* ============================================================
   MENU RESPONSE
============================================================ */

export interface TeamAccessMenuResponse {
  menus: TeamAccessMenu[];
  unit_groups?: TeamAccessUnitMenuGroup[];

  placement_type: PlacementType;

  placement_id: string;

  placement_name: string;
}


/* ============================================================
   CREATE RESPONSE
============================================================ */

export interface CreateTeamAccessResponse {
  ok: boolean;

  manpower_id: string;

  user_id: string;

  email: string;

  status?: "pending" | "approved";
  approval_required?: boolean;
  approval_request_id?: string | null;

  message?: string;
}


/* ============================================================
   UPDATE RESPONSE
============================================================ */

export interface UpdateTeamAccessResponse {
  ok: boolean;

  manpower_id: string;

  user_id: string;

  status?: "pending" | "approved";
  approval_required?: boolean;
  approval_request_id?: string | null;

  message?: string;
}


/* ============================================================
   GENERIC API RESPONSE
============================================================ */

export interface TeamAccessApiResponse<T> {
  data?: T;

  message?: string;

  success?: boolean;
}


/* ============================================================
   DRAWER OPEN DATA
============================================================ */

export interface OpenTeamAccessDrawer {
  mode: TeamAccessDrawerMode;

  target: TeamAccessDrawerTarget;
}


/* ============================================================
   LOADING STATE
============================================================ */

export interface TeamAccessLoadingState {
  list: boolean;

  menu: boolean;

  roles: boolean;

  submit: boolean;
}


/* ============================================================
   ERROR STATE
============================================================ */

export interface TeamAccessErrorState {
  list: string | null;

  menu: string | null;

  roles: string | null;

  submit: string | null;
}
