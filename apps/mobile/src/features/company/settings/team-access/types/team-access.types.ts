//================================================================================
//apps\mobile\src\features\company\settings\team-access\types\team-access.types.ts
//================================================================================
export type PlacementType = 'company' | 'unit';
export type TeamAccessStatus = 'active' | 'inactive' | 'no_access';
export type TeamAccessMode = 'create' | 'edit';

export type TeamPermission = {
  id?: string;
  feature_key: string;
  action?: string;
  label?: string;
  module?: string;
  parent_key?: string;
  order_number?: number;
  scope?: 'company' | 'unit';
  unit_uuid?: string | null;
};

export type CompanyRole = {
  id: string;
  company_id?: string;
  jabatan_id?: string | null;
  name: string;
  description?: string | null;
  scope_id?: string | null;
  scope_code?: string | null;
  scope_name?: string | null;
  is_active?: boolean;
};

export type TeamAccessMenu = {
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
  menu_scope?: 'company' | 'unit' | 'both' | 'base' | null;
  children?: TeamAccessMenu[];
};

export type TeamAccessUnitMenuGroup = {
  unit_id: string;
  unit_name: string;
  menus: TeamAccessMenu[];
};

export type TeamAccessPermissionConfig = {
  company: string[];
  units: Array<{ unit_id: string; unit_name?: string; permission_keys: string[] }>;
};

export type TeamAccessMember = {
  manpower_id: string;
  nama: string;
  email?: string | null;
  no_hp?: string | null;
  jabatan_id?: string | null;
  jabatan_name?: string | null;
  unit_usaha_id?: string | null;
  penempatan_type?: PlacementType | string | null;
  penempatan_name?: string | null;
  manpower_status?: string | null;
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
  access_status: TeamAccessStatus | string;
  created_at?: string | null;
  updated_at?: string | null;
};

export type TeamAccessRoleAssignment = {
  id?: string | null;
  name: string;
  scope_code?: string | null;
  kind?: 'global' | 'company';
};

export type TeamAccessGroup = {
  id: string;
  name: string;
  placement_type: PlacementType;
  company_id?: string;
  unit_id?: string | null;
  bidang_usaha_id?: string | null;
  company_type_kode?: string | null;
  members: TeamAccessMember[];
  total_members: number;
  total_with_access: number;
  total_without_access: number;
};

export type TeamAccessTarget = { manpower: TeamAccessMember; group: TeamAccessGroup };
export type TeamAccessFormValues = { permissions: TeamAccessPermissionConfig | string[] };
export type CreateTeamAccessPayload = {
  manpower_id: string;
  jabatan_id?: string | null;
  company_role_id: string;
  permissions: TeamAccessPermissionConfig | string[];
};
export type UpdateTeamAccessPayload = {
  manpower_id: string;
  jabatan_id?: string | null;
  company_role_id: string;
  permissions: TeamAccessPermissionConfig | string[];
};

export type TeamAccessListResponse = { groups: TeamAccessGroup[]; total: number };
export type CompanyRoleListResponse = { roles: CompanyRole[]; total: number };
export type TeamAccessMenuResponse = {
  menus: TeamAccessMenu[];
  unit_groups?: TeamAccessUnitMenuGroup[];
  placement_type: PlacementType;
  placement_id: string;
  placement_name: string;
};
