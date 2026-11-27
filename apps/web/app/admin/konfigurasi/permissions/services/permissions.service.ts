//======================================================================
// apps\web\app\admin\konfigurasi\permissions\services\permissions.service.ts
//======================================================================

import axios from "@/lib/axios";

import type {
  PermissionAction,
  PermissionGroup,
} from "../types/permissions.types";

/* ===========================================================
 * GET TREE
 * =========================================================== */

export async function getPermissions(): Promise<
  PermissionGroup[]
> {
  const res = await axios.get(
    "/core/permissions/full"
  );

  return Array.isArray(res.data)
    ? res.data
    : [];
}

/* ===========================================================
 * CREATE
 * =========================================================== */

export async function createPermission(
  featureKey: string,
  action: PermissionAction
) {
  const res = await axios.post(
    "/core/permissions",
    {
      feature_key: featureKey,
      action,
      is_active: true,
    }
  );

  return res.data;
}

/* ===========================================================
 * TOGGLE
 * =========================================================== */

export async function togglePermission(
  id: number,
  active: boolean
) {
  const res = await axios.patch(
    `/core/permissions/${id}`,
    {
      is_active: active,
    }
  );

  return res.data;
}

/* ===========================================================
 * DELETE
 * =========================================================== */

export async function deletePermission(
  id: number
) {
  const res = await axios.delete(
    `/core/permissions/${id}`
  );

  return res.data;
}