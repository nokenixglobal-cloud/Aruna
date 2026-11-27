//======================================================
// apps/web/app/dashboard/_core/dashboard.service.ts
//======================================================

import axios from "@/lib/axios";


/* =====================================================
   TYPES
===================================================== */

export interface DashboardInitialData {
  user: any;
  company: any;
  units: any[];
  businessFields: any[];
  sidebarMenus: any[];
}


export interface DashboardActiveData {
  unit: any;
  activeMenus: any[];
}

export interface DashboardTenantData {
  tenant: {
    id: string;
  } | null;
  tenantMenus: any[];
}
/* =====================================================
   LOAD INITIAL DASHBOARD
   - User
   - Company
   - Units
   - Company Sidebar Menus
===================================================== */

export async function loadInitialDashboard(
  isAdminMode: boolean,
): Promise<DashboardInitialData> {

  const userEndpoint =
    isAdminMode
      ? "/auth/user/system-me"
      : "/auth/user/me";


  /*
   * ---------------------------------------------------
   * USER
   * ---------------------------------------------------
   */

  const userRes =
    await axios.get(
      userEndpoint,
    );


  /*
   * ---------------------------------------------------
   * COMPANY SIDEBAR
   *
   * Endpoint ini HARUS mengembalikan:
   *
   * {
   *   data: {
   *     companyMenus: [...]
   *   }
   * }
   *
   * companyMenus hanya menu milik company.
   *
   * Menu bidang/unit usaha TIDAK masuk di sini.
   * ---------------------------------------------------
   */

  const [menuResult] = await Promise.allSettled([axios.get("/menus/sidebar")]);
  const menuRes = menuResult.status === "fulfilled" ? menuResult.value : null;


  /*
   * ---------------------------------------------------
   * BUSINESS FIELDS
   *
   * Tetap di-load untuk kebutuhan lain,
   * terutama Admin Mode.
   *
   * Sidebar tenant TIDAK menggunakan ini
   * untuk menampilkan unit usaha.
   * ---------------------------------------------------
   */

  const bidangResult = await axios.get("/master/public/business-fields").then(
    (response) => ({ response }),
    () => ({ response: null }),
  );
  const bidangRes = bidangResult.response;


  /*
   * ---------------------------------------------------
   * NORMALIZE USER
   * ---------------------------------------------------
   */

  const user =
    userRes.data?.user ??
    userRes.data?.data?.user ??
    null;

  const sidebarUnitResponse = await axios
    .get("/menus/sidebar/units")
    .catch(() => null);
  const sidebarUnitPayload = sidebarUnitResponse?.data?.data ?? sidebarUnitResponse?.data;
  const sidebarUnitRows = Array.isArray(sidebarUnitPayload)
    ? sidebarUnitPayload
    : Array.isArray(sidebarUnitPayload?.units)
      ? sidebarUnitPayload.units
      : null;

  /*
   * ---------------------------------------------------
   * NORMALIZE COMPANY MENUS
   *
   * Mendukung response:
   *
   * {
   *   data: {
   *     companyMenus: [...]
   *   }
   * }
   *
   * ---------------------------------------------------
   */

  const menuData =
    menuRes?.data?.data ??
    menuRes?.data ??
    {};


  const sidebarMenus =
    Array.isArray(
      menuData?.companyMenus,
    )
      ? menuData.companyMenus
      : Array.isArray(menuData)
        ? menuData
        : [];

  /*
   * ---------------------------------------------------
   * BUSINESS FIELDS
   * ---------------------------------------------------
   */

  const businessFields =
    bidangRes?.data?.data ??
    bidangRes?.data ??
    [];


  /*
   * ---------------------------------------------------
   * RETURN
   * ---------------------------------------------------
   */

  return {

    user,

    company:
      user?.company
        ? {
            ...user.company,
            company_uuid:
              user.company.company_uuid ??
              user.company_uuid ??
              undefined,
          }
        : user?.company_uuid
          ? {
              company_uuid:
                user.company_uuid,
            }
          : null,

    /*
     * Unit usaha berasal dari company/user.
     *
     * Ini yang ditampilkan:
     *
     * Indomega Design
     * Indomega Cafe
     * Indomega Mart
     */

    units: (() => {
      const rawUnits = sidebarUnitRows ?? (Array.isArray(user?.units) && user.units.length
        ? user.units
        : Array.isArray(user?.company?.units)
          ? user.company.units
          : []);
      return rawUnits
        .map((unit: any) => ({
          ...unit,
          // company_units.id is the row's internal key; dashboard routes
          // and API authorization must use the business unit_uuid.
          id: String(unit?.unit_uuid ?? unit?.unit_id ?? unit?.id ?? ""),
          nama_unit: String(unit?.nama_unit ?? unit?.unit_name ?? unit?.name ?? "Unit usaha"),
          bidang_usaha: unit?.bidang_usaha ?? (unit?.bidang_usaha_id ? { id: unit.bidang_usaha_id, icon: unit?.bidang_usaha_icon } : null),
        }))
        .filter((unit: any) => unit.id);
    })(),

    /*
     * Hanya untuk kebutuhan lain/Admin.
     *
     * BUKAN sumber tampilan unit sidebar tenant.
     */

    businessFields:
      Array.isArray(businessFields)
        ? businessFields
        : [],

    /*
     * Hanya menu COMPANY.
     */

    sidebarMenus:
      Array.isArray(sidebarMenus)
        ? sidebarMenus
        : [],

  };

}


/* =====================================================
   LOAD ACTIVE DASHBOARD
   - Active Unit
   - Unit Features / Menus
===================================================== */

export async function loadActiveDashboard(
  unitUuid: string,
): Promise<DashboardActiveData> {

  if (!unitUuid) {
    return {
      unit: null,
      activeMenus: [],
    };
  }


  /*
   * ---------------------------------------------------
   * ACTIVE UNIT SIDEBAR
   * ---------------------------------------------------
   */

  const res =
    await axios.get(
      `/menus/sidebar/${unitUuid}`,
    );


  const data =
    res.data?.data ??
    res.data ??
    {};


  const rawUnit =
    data?.unit;


  /*
   * ---------------------------------------------------
   * ACTIVE UNIT
   * ---------------------------------------------------
   */

  const unit =
    rawUnit
      ? {
          id:
            rawUnit.unit_uuid,
          nama_unit:
            rawUnit.unit_name,
          alamat_unit:
            rawUnit.unit_address,
          logo_unit:
            rawUnit.unit_logo,
          bidang_usaha:
            rawUnit.bidang_usaha,
        }
      : null;


  /*
   * ---------------------------------------------------
   * ACTIVE MENUS
   *
   * Ini adalah Feature milik unit aktif.
   *
   * Contoh:
   *
   * Indomega Design
   * ├── Feature A
   * ├── Feature B
   * └── Feature C
   *
   * Menu ini TIDAK ditampilkan di sidebar utama.
   * Akan digunakan oleh SUBHEADER.
   * ---------------------------------------------------
   */

  const activeMenus =
    Array.isArray(data?.menus)
      ? data.menus
      : [];
  return {
    unit,
    activeMenus,
  };
}

/* =====================================================
   LOAD TENANT DASHBOARD
   - Tenant
   - Tenant Menu Configuration
   - Master Menus
===================================================== */

export async function loadTenantDashboard(
  tenantUuid: string,
): Promise<DashboardTenantData> {

  if (!tenantUuid) {
    return {
      tenant: null,
      tenantMenus: [],
    };
  }

  const response = await axios.get(
    `/menus/sidebar/tenant/${encodeURIComponent(tenantUuid)}`,
  );
  const payload = response.data?.data ?? response.data;
  const tenantMenus = Array.isArray(payload) ? payload : [];

  /*
   * ---------------------------------------------------
   * TENANT
   * ---------------------------------------------------
   */

  return {
    tenant: {
      id: tenantUuid,
    },

    tenantMenus,
  };
}
