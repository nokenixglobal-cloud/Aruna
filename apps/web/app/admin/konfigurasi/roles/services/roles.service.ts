//===============================================================
// apps\web\app\admin\konfigurasi\roles\services\roles.service.ts
//===============================================================

import axios from "@/lib/axios";

import type {
  RoleRow,
  RoleFormData,
  RoleScope,
  RoleScopeFormData,
  RolesFilter,
} from "../types/roles.types";


// ===========================================================
// RESPONSE HELPER
// ===========================================================

function unwrapArray<T>(
  responseData: unknown,
): T[] {

  if (Array.isArray(responseData)) {
    return responseData as T[];
  }

  if (
    responseData &&
    typeof responseData === "object" &&
    "data" in responseData &&
    Array.isArray(
      (responseData as {
        data?: unknown;
      }).data,
    )
  ) {
    return (
      (responseData as {
        data: T[];
      }).data
    );
  }

  return [];
}


// ===========================================================
// GET ROLES
// ===========================================================

export async function getRoles(
  filter: RolesFilter,
): Promise<RoleRow[]> {

  const params =
    new URLSearchParams();


  if (
    filter.scope_id &&
    filter.scope_id !== "all"
  ) {
    params.append(
      "scope_id",
      filter.scope_id,
    );
  }


  if (
    filter.status &&
    filter.status !== "all"
  ) {
    params.append(
      "status",
      filter.status,
    );
  }


  const query =
    params.toString();


  const { data } =
    await axios.get(
      query
        ? `/core/roles?${query}`
        : "/core/roles",
    );


  return unwrapArray<RoleRow>(
    data,
  );
}


// ===========================================================
// GET ALL SCOPES
// ===========================================================

export async function getRoleScopes(): Promise<
  RoleScope[]
> {

  const { data } =
    await axios.get(
      "/core/role-scopes",
    );


  return unwrapArray<RoleScope>(
    data,
  );
}


// ===========================================================
// GET ACTIVE SCOPES
// ===========================================================

export async function getActiveRoleScopes(): Promise<
  RoleScope[]
> {

  const { data } =
    await axios.get(
      "/core/role-scopes/active",
    );


  return unwrapArray<RoleScope>(
    data,
  );
}


// ===========================================================
// GET SCOPE BY CODE
// ===========================================================

/**
 * Digunakan ketika system membutuhkan scope
 * berdasarkan identifier stabil.
 *
 * Contoh:
 *
 * getRoleScopeByCode("COMPANY")
 *
 * Tidak bergantung pada nama scope.
 */

export async function getRoleScopeByCode(
  code: string,
): Promise<RoleScope> {

  const normalizedCode =
    code.trim().toUpperCase();


  if (!normalizedCode) {
    throw new Error(
      "Kode scope wajib diisi",
    );
  }


  const { data } =
    await axios.get(
      `/core/role-scopes/code/${encodeURIComponent(
        normalizedCode,
      )}`,
    );


  return (
    data?.data ??
    data
  ) as RoleScope;
}


// ===========================================================
// GET ACTIVE SCOPE BY CODE
// ===========================================================

/**
 * Shortcut untuk mengambil scope aktif
 * berdasarkan code.
 */

export async function getActiveRoleScopeByCode(
  code: string,
): Promise<RoleScope> {

  const normalizedCode =
    code.trim().toUpperCase();


  if (!normalizedCode) {
    throw new Error(
      "Kode scope wajib diisi",
    );
  }


  const { data } =
    await axios.get(
      `/core/role-scopes/code/${encodeURIComponent(
        normalizedCode,
      )}/active`,
    );


  return (
    data?.data ??
    data
  ) as RoleScope;
}


// ===========================================================
// CREATE SCOPE
// ===========================================================

export async function createRoleScope(
  payload: RoleScopeFormData,
) {

  const code =
    payload.code
      .trim()
      .toUpperCase();


  const name =
    payload.name.trim();


  if (!code) {
    throw new Error(
      "Kode scope wajib diisi",
    );
  }


  if (!name) {
    throw new Error(
      "Nama scope wajib diisi",
    );
  }


  const body = {

    code,

    name,

    description:
      payload.description.trim() ||
      null,

    is_active:
      payload.is_active,
  };


  const { data } =
    await axios.post(
      "/core/role-scopes",
      body,
    );


  return data;
}


// ===========================================================
// UPDATE SCOPE
// ===========================================================

/**
 * Code TIDAK dikirim.
 *
 * Code adalah identifier sistem dan
 * immutable setelah scope dibuat.
 */

export async function updateRoleScope(
  id: string,
  payload: RoleScopeFormData,
) {

  if (!id) {
    throw new Error(
      "Scope ID wajib diisi",
    );
  }


  const body = {

    name:
      payload.name.trim(),

    description:
      payload.description.trim() ||
      null,

    is_active:
      payload.is_active,
  };


  const { data } =
    await axios.put(
      `/core/role-scopes/${id}`,
      body,
    );


  return data;
}


// ===========================================================
// DELETE SCOPE
// ===========================================================

export async function deleteRoleScope(
  id: string,
) {

  if (!id) {
    throw new Error(
      "Scope ID wajib diisi",
    );
  }


  const { data } =
    await axios.delete(
      `/core/role-scopes/${id}`,
    );


  return data;
}


// ===========================================================
// TOGGLE SCOPE
// ===========================================================

/**
 * Controller menggunakan:
 *
 * PATCH /core/role-scopes/:id
 *
 * Bukan endpoint /toggle.
 */

export async function toggleRoleScope(
  id: string,
  active: boolean,
) {

  if (!id) {
    throw new Error(
      "Scope ID wajib diisi",
    );
  }


  const { data } =
    await axios.patch(
      `/core/role-scopes/${id}`,
      {
        is_active: !active,
      },
    );


  return data;
}


// ===========================================================
// CREATE ROLE
// ===========================================================

export async function createRole(
  payload: RoleFormData,
) {

  const body = {

    name:
      payload.name.trim(),

    description:
      payload.description.trim() ||
      null,

    scope_id:
      payload.scope_id,

    is_active:
      payload.is_active,
  };


  const { data } =
    await axios.post(
      "/core/roles",
      body,
    );


  return data;
}


// ===========================================================
// UPDATE ROLE
// ===========================================================

export async function updateRole(
  id: string,
  payload: RoleFormData,
) {

  if (!id) {
    throw new Error(
      "Role ID wajib diisi",
    );
  }


  const body = {

    name:
      payload.name.trim(),

    description:
      payload.description.trim() ||
      null,

    scope_id:
      payload.scope_id,

    is_active:
      payload.is_active,
  };


  const { data } =
    await axios.put(
      `/core/roles/${id}`,
      body,
    );


  return data;
}


// ===========================================================
// DELETE ROLE
// ===========================================================

export async function deleteRole(
  id: string,
) {

  if (!id) {
    throw new Error(
      "Role ID wajib diisi",
    );
  }


  const { data } =
    await axios.delete(
      `/core/roles/${id}`,
    );


  return data;
}


// ===========================================================
// TOGGLE ROLE
// ===========================================================

export async function toggleRole(
  id: string,
  active: boolean,
) {

  if (!id) {
    throw new Error(
      "Role ID wajib diisi",
    );
  }


  const { data } =
    await axios.patch(
      `/core/roles/${id}/toggle`,
      {
        is_active: !active,
      },
    );


  return data;
}