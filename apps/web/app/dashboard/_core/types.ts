//=============================================
// apps/web/app/dashboard/_core/types.ts
//=============================================

/* =====================================================
   COMPANY
===================================================== */

export interface DashboardCompany {
  company_uuid?: string;
  company_name?: string;
  company_logo?: string | null;
  tagline?: string | null;
  company_type?: string;
  company_address?: string | null;
}

/* =====================================================
   TENANT
===================================================== */

export interface DashboardTenant {
  id: string;
  name: string;
  slug?: string;
  logo?: string | null;
}

/* =====================================================
   BIDANG USAHA
===================================================== */

export interface DashboardBusinessSector {
  id?: number;
  sector_id?: string;
  kode?: string;
  nama?: string;
  icon?: string | null;
}

/* =====================================================
   UNIT USAHA
===================================================== */

export interface DashboardUnit {
  id: string;
  nama_unit: string;
  alamat_unit?: string;
  logo_unit?: string | null;
  bidang_usaha?: DashboardBusinessSector[] | null;
}


/* =====================================================
   ROLE
===================================================== */

export interface DashboardRole {
  name: string;
  level: string;
  scope: string;
}

/* =====================================================
   USER
===================================================== */

export interface DashboardUser {
  id: string;
  email: string;
  no_hp?: string | null;
  phone?: string | null;
  nama: string;
  role: string;
  roles: DashboardRole[];

  company_id?: string | null;

  avatar_url?: string | null;
  company?: DashboardCompany | null;
  units: DashboardUnit[];
  tenant?: DashboardTenant | null;

  tenant_id?: string | null;
  company_uuid?: string | null;
  tenant_company_id?: string | null;

  status_setup?: boolean;
  is_approved?: boolean;
  has_paid?: boolean;
}

/* =====================================================
   SIDEBAR MENU
===================================================== */

export interface DashboardMenu {
  id: string;
  parent_id?: string | null;
  label: string;
  key: string;
  route: string;
  module?: string;
  icon?: string;

  description?: string | null;
  desc?: string | null;

  level: number;
  order_number?: number;
  permission_key?: string;
  group_name?: string;
  menu_scope?: "company" | "unit" | null;
  company_type_kode?: string;
  is_base_menu?: boolean;
  is_visible?: boolean;
  is_active?: boolean;
  is_locked?: boolean;
  is_company_type_menu_configured?: boolean;
  is_company_addon_active?: boolean;
  /** Child menu routes excluded from this tenant's effective menu tree. */
  unconfigured_child_routes?: string[];
  children: DashboardMenu[];
}

/* =====================================================
   INITIAL DASHBOARD
===================================================== */

export interface DashboardInitial {
  user: DashboardUser | null;
  company: DashboardCompany | null;
  units: DashboardUnit[];
  sidebarMenus: DashboardMenu[];
}
/* =====================================================
   ACTIVE DASHBOARD
===================================================== */

export interface DashboardActive {
  unit: DashboardUnit | null;
  activeMenus: DashboardMenu[];
}

/* =====================================================
   DASHBOARD CONTEXT STATE
===================================================== */

/* =====================================================
   DASHBOARD CONTEXT STATE
===================================================== */

export interface DashboardState {
  loading: boolean;
  isAdminMode: boolean | null;

  user: DashboardUser | null;

  company: DashboardCompany | null;

  tenant: DashboardTenant | null;

  units: DashboardUnit[];

  businessFields: DashboardBusinessSector[];

  activeUnit: DashboardUnit | null;

  sidebarMenus: DashboardMenu[];

  tenantMenus: DashboardMenu[];

  activeMenus: DashboardMenu[];
}
