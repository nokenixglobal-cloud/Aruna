//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\services\teamAccessService.ts
//======================================================================

import axios from "@/lib/axios";

import type {
  TeamAccessGroup,
  TeamAccessMenu,
  CompanyRole,
  CreateTeamAccessPayload,
  UpdateTeamAccessPayload,
  TeamAccessListResponse,
  TeamAccessMenuResponse,
  CompanyRoleListResponse,
  CreateTeamAccessResponse,
  UpdateTeamAccessResponse,
} from "../types/teamAccess";


/* ============================================================
   HELPERS
============================================================ */

function unwrap<T>(response: any): T {
  return (
    response?.data?.data ??
    response?.data ??
    response
  );
}

function isValidPermissionConfig(value: unknown): boolean {
  if (Array.isArray(value)) return true;
  if (!value || typeof value !== "object") return false;

  const config = value as { company?: unknown; units?: unknown };
  if (config.company !== undefined && !Array.isArray(config.company)) return false;
  if (config.units !== undefined && !Array.isArray(config.units)) return false;

  return (config.units ?? []).every((unit: any) =>
    typeof unit?.unit_id === "string" && Array.isArray(unit?.permission_keys),
  );
}


/* ============================================================
   LIST TEAM ACCESS
============================================================ */

export async function getTeamAccess(): Promise<TeamAccessListResponse> {

  const response = await axios.get(
    "/company-hrd/team/access",
  );

  const data = unwrap<any>(response);


  /*
   * Backend wajib menentukan:
   *
   * - manpower yang sudah disetujui
   * - penempatan Company / Unit
   * - grouping berdasarkan penempatan
   * - status account / access
   *
   * Frontend tidak melakukan filtering
   * berdasarkan status di sini.
   */

  if (Array.isArray(data)) {

    const groups =
      data as TeamAccessGroup[];

    return {
      groups,
      total:
        groups.reduce(
          (
            total,
            group,
          ) =>
            total +
            (
              group.members?.length ??
              0
            ),
          0,
        ),
    };
  }


  const groups =
    Array.isArray(data?.groups)
      ? data.groups as TeamAccessGroup[]
      : [];


  const total =
    typeof data?.total === "number"
      ? data.total
      : groups.reduce(
          (
            result,
            group,
          ) =>
            result +
            (
              group.members?.length ??
              0
            ),
          0,
        );


  return {
    groups,
    total,
  };
}


/* ============================================================
   GET COMPANY ROLES
============================================================ */

export async function getCompanyRoles(): Promise<CompanyRoleListResponse> {

  const response = await axios.get(
    "/company-hrd/team/access/roles/company",
  );

  const data = unwrap<any>(response);


  if (Array.isArray(data)) {

    const roles =
      data as CompanyRole[];

    return {
      roles,
      total: roles.length,
    };
  }


  const roles =
    Array.isArray(data?.roles)
      ? data.roles as CompanyRole[]
      : [];


  return {
    roles,
    total:
      typeof data?.total === "number"
        ? data.total
        : roles.length,
  };
}


/* ============================================================
   GET MENUS BY COMPANY
============================================================ */

export async function getCompanyAccessMenus(): Promise<TeamAccessMenuResponse> {

  const response = await axios.get(
    "/company-hrd/team/access/menus/company",
  );

  const data = unwrap<any>(response);


  if (Array.isArray(data)) {

    return {
      menus: data as TeamAccessMenu[],
      unit_groups: [],

      placement_type:
        "company",

      placement_id:
        "COMPANY",

      placement_name:
        "Company & Unit Usaha",
    };
  }


  return {
    menus:
      Array.isArray(data?.menus)
        ? data.menus as TeamAccessMenu[]
        : [],

    unit_groups: Array.isArray(data?.unit_groups)
      ? data.unit_groups.map((group: any) => ({
          unit_id: String(group.unit_id),
          unit_name: String(group.unit_name ?? 'Unit Usaha'),
          menus: Array.isArray(group.menus) ? group.menus as TeamAccessMenu[] : [],
        }))
      : [],

    placement_type:
      "company",

    placement_id:
      data?.placement_id ??
      "COMPANY",

    placement_name:
      data?.placement_name ??
      "Company & Unit Usaha",
  };
}


/* ============================================================
   GET MENUS BY UNIT
============================================================ */

export async function getUnitAccessMenus(
  unitId: string,
): Promise<TeamAccessMenuResponse> {

  if (!unitId?.trim()) {
    throw new Error(
      "Unit ID wajib diisi",
    );
  }


  const response = await axios.get(
    `/company-hrd/team/access/menus/unit/${encodeURIComponent(unitId)}`,
  );

  const data = unwrap<any>(response);


  if (Array.isArray(data)) {

    return {
      menus: data as TeamAccessMenu[],

      placement_type:
        "unit",

      placement_id:
        unitId,

      placement_name:
        "Unit",
    };
  }


  return {
    menus:
      Array.isArray(data?.menus)
        ? data.menus as TeamAccessMenu[]
        : [],

    placement_type:
      "unit",

    placement_id:
      data?.placement_id ??
      unitId,

    placement_name:
      data?.placement_name ??
      "Unit",
  };
}


/* ============================================================
   GET MENUS FOR MANPOWER
============================================================ */

export async function getMenusForManpower(
  placementType:
    | "company"
    | "unit",

  placementId?:
    | string
    | null,
): Promise<TeamAccessMenuResponse> {
  // Return Company menus and separately scoped menus for every Company Unit.
  void placementType;
  void placementId;
  return getCompanyAccessMenus();
}


/* ============================================================
   CREATE TEAM ACCESS
============================================================ */

export async function createTeamAccess(
  payload:
    CreateTeamAccessPayload,
): Promise<CreateTeamAccessResponse> {

  if (!payload?.manpower_id) {
    throw new Error(
      "Manpower ID wajib diisi",
    );
  }


  /*
   * Jabatan diperlukan karena role
   * ditentukan berdasarkan jabatan.
   */

  if (!payload.jabatan_id) {
    throw new Error(
      "Jabatan ID wajib diisi",
    );
  }


  if (!payload.company_role_id) {
    throw new Error(
      "Company Role ID wajib diisi",
    );
  }


  if (!isValidPermissionConfig(payload.permissions)) {
    throw new Error(
      "Format izin Company dan Unit tidak valid",
    );
  }


  const response =
    await axios.post(
      "/company-hrd/team/access",
      payload,
    );


  return unwrap<CreateTeamAccessResponse>(
    response,
  );
}


/* ============================================================
   UPDATE TEAM ACCESS
============================================================ */

export async function updateTeamAccess(
  manpowerId: string,

  payload:
    UpdateTeamAccessPayload,
): Promise<UpdateTeamAccessResponse> {

  if (!manpowerId) {
    throw new Error(
      "Manpower ID wajib diisi",
    );
  }


  if (!payload?.company_role_id) {
    throw new Error(
      "Company Role ID wajib diisi",
    );
  }


  if (!isValidPermissionConfig(payload.permissions)) {
    throw new Error(
      "Format izin Company dan Unit tidak valid",
    );
  }


  const response =
    await axios.patch(
      `/company-hrd/team/access/${encodeURIComponent(manpowerId)}`,
      payload,
    );


  return unwrap<UpdateTeamAccessResponse>(
    response,
  );
}


/* ============================================================
   REVOKE TEAM ACCESS
============================================================ */

export async function revokeTeamAccess(
  userId: string,
): Promise<{
  ok: boolean;
}> {

  if (!userId) {
    throw new Error(
      "User ID wajib diisi",
    );
  }


  const response =
    await axios.delete(
      `/company-hrd/team/access/${encodeURIComponent(userId)}`,
    );


  return unwrap<{
    ok: boolean;
  }>(
    response,
  );
}


/* ============================================================
   TOGGLE ACTIVE
============================================================ */

export async function toggleTeamAccess(
  userId: string,
): Promise<{
  ok: boolean;
  status: number;
}> {

  if (!userId) {
    throw new Error(
      "User ID wajib diisi",
    );
  }


  const response =
    await axios.patch(
      `/company-hrd/team/access/${encodeURIComponent(userId)}/toggle`,
    );


  return unwrap<{
    ok: boolean;
    status: number;
  }>(
    response,
  );
}


/* ============================================================
   RESET INITIAL PASSWORD
============================================================ */

export async function resetTeamPassword(
  userId: string,

  initialPassword: string,
): Promise<{
  ok: boolean;
  message?: string;
}> {

  if (!userId) {
    throw new Error(
      "User ID wajib diisi",
    );
  }


  if (!initialPassword?.trim()) {
    throw new Error(
      "Password awal wajib diisi",
    );
  }


  const response =
    await axios.patch(
      `/company-hrd/team/access/${encodeURIComponent(userId)}/reset-password`,
      {
        initial_password:
          initialPassword.trim(),
      },
    );


  return unwrap<{
    ok: boolean;
    message?: string;
  }>(
    response,
  );
}
