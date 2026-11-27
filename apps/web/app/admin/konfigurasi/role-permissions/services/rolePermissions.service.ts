//====================================================================================
// apps\web\app\admin\konfigurasi\role-permissions\services\rolePermissions.service.ts
//====================================================================================

import axios from "@/lib/axios";

import type {
  RoleOption,
  RolePermissionSummary,
  PermissionGroup,
  RolePermission,
} from "../types/rolePermissions.types";


/* ===========================================================
 * GET ROLES
 * =========================================================== */

export async function getRoles(): Promise<
  RoleOption[]
> {

  const res =
    await axios.get(
      "/core/roles"
    );

  return Array.isArray(
    res.data
  )
    ? res.data
    : [];

}


/* ===========================================================
 * GET ROLE PERMISSION SUMMARY
 *
 * Digunakan oleh halaman utama:
 *
 * /admin/konfigurasi/role-permissions
 *
 * Endpoint:
 *
 * GET /core/role-permissions/summary
 *
 * Mengembalikan:
 *
 * - Role
 * - Status role
 * - Total permission
 * - Assigned permission
 * - Unassigned permission
 * - Total feature
 * - Feature terkonfigurasi
 * - Persentase konfigurasi
 * =========================================================== */

export async function getRolePermissionSummary(): Promise<
  RolePermissionSummary[]
> {

  const res =
    await axios.get(
      "/core/role-permissions/summary"
    );

  if (
    !Array.isArray(
      res.data
    )
  ) {

    return [];

  }

  return res.data.map(
    (
      item
    ): RolePermissionSummary => ({

      role_id:
        String(
          item.role_id ?? ""
        ),

      role_name:
        String(
          item.role_name ?? ""
        ),

      description:
        item.description ??
        null,

      level:
        item.level ??
        null,

      scope_id: item.scope_id == null ? null : String(item.scope_id),

      scope:
        item.scope ??
        null,

      scope_description: item.scope_description ?? null,

      is_active:
        Boolean(
          item.is_active
        ),

      total_permissions:
        Number(
          item.total_permissions ??
          0
        ),

      assigned_permissions:
        Number(
          item.assigned_permissions ??
          0
        ),

      unassigned_permissions:
        Number(
          item.unassigned_permissions ??
          0
        ),

      total_features:
        Number(
          item.total_features ??
          0
        ),

      configured_features:
        Number(
          item.configured_features ??
          0
        ),

      configuration_percentage:
        Number(
          item.configuration_percentage ??
          0
        ),

    })
  );

}


/* ===========================================================
 * GET PERMISSION TREE
 *
 * Khusus Role Permissions:
 *
 * Tampilkan:
 * 1. Menu yang mempunyai action
 * 2. Menu yang mempunyai child dengan action
 * 3. Child yang mempunyai action
 *
 * Sembunyikan:
 * 1. Menu tanpa action
 * 2. Feature tanpa action
 * 3. Menu tanpa action dan tanpa child ber-action
 *
 * Backend tetap mengirim SEMUA menu karena
 * halaman Permissions membutuhkan menu kosong
 * untuk membuat action baru.
 * =========================================================== */

export async function getPermissionTree(): Promise<
  PermissionGroup[]
> {

  const res =
    await axios.get(
      "/core/permissions/full"
    );


  if (
    !Array.isArray(
      res.data
    )
  ) {

    return [];

  }


  /* ===========================================================
   * FILTER FEATURE SECARA RECURSIVE
   * =========================================================== */

  const filterFeatures = (
    features: any[]
  ): any[] => {

    if (
      !Array.isArray(
        features
      )
    ) {

      return [];

    }


    return features
      .map(
        (feature) => {

          const actions =
            Array.isArray(
              feature.actions
            )
              ? feature.actions
              : [];


          /*
           * Proses child lebih dahulu.
           */
          const children =
            filterFeatures(
              feature.children
            );


          /*
           * Feature dianggap valid
           * apabila:
           *
           * 1. punya action
           * ATAU
           * 2. punya child yang valid
           */
          const hasActions =
            actions.length > 0;

          const hasChildren =
            children.length > 0;


          /*
           * Feature kosong total
           * tidak dikirim ke Role Permissions.
           */
          if (
            !hasActions &&
            !hasChildren
          ) {

            return null;

          }


          return {

            feature_key:
              String(
                feature.feature_key ??
                ""
              ),

            label:
              String(
                feature.label ??
                ""
              ),

            level:
              Number(
                feature.level ??
                0
              ),

            actions,

            children,

          };

        }
      )
      .filter(
        (
          feature
        ): feature is any =>
          feature !== null
      );

  };


  /* ===========================================================
   * BUILD GROUP
   * =========================================================== */

  return res.data

    .map(
      (
        group
      ): PermissionGroup | null => {

        const level =
          Number(
            group.level ??
            0
          );


        /*
         * Permission langsung
         * milik parent.
         */
        const actions =
          Array.isArray(
            group.actions
          )
            ? group.actions
            : [];


        /*
         * Filter seluruh child.
         */
        const children =
          filterFeatures(
            group.children
          );


        /*
         * Parent valid apabila:
         *
         * 1. punya action sendiri
         * ATAU
         * 2. mempunyai child yang
         *    masih punya action.
         */
        const hasActions =
          actions.length > 0;

        const hasChildren =
          children.length > 0;


        /*
         * Parent kosong total
         * tidak ditampilkan di Role Permissions.
         */
        if (
          !hasActions &&
          !hasChildren
        ) {

          return null;

        }


        return {

          parent_key:
            String(
              group.parent_key ??
              ""
            ),

          parent_label:
            String(
              group.parent_label ??
              ""
            ),

          level,

          level_name:
            String(
              group.level_name ??
              `Menu Level ${level}`
            ),

          actions,

          children,

        };

      }
    )

    .filter(
      (
        group
      ): group is PermissionGroup =>
        group !== null
    );

}


/* ===========================================================
 * GET ROLE PERMISSIONS
 * =========================================================== */

export async function getRolePermissions(
  roleId: string
): Promise<
  RolePermission[]
> {

  if (!roleId) {

    return [];

  }


  const res =
    await axios.get(
      "/core/role-permissions",
      {
        params: {
          role_id:
            roleId,
        },
      }
    );


  return Array.isArray(
    res.data
  )
    ? res.data
    : [];

}


/* ===========================================================
 * ASSIGN PERMISSION
 * =========================================================== */

export async function assignPermission(
  roleId: string,
  permissionId: number
) {

  const res =
    await axios.post(
      "/core/role-permissions",
      {
        role_id:
          roleId,

        permission_id:
          permissionId,
      }
    );


  return res.data;

}


/* ===========================================================
 * REMOVE PERMISSION
 * =========================================================== */

export async function removePermission(
  roleId: string,
  permissionId: number
) {

  const res =
    await axios.delete(
      "/core/role-permissions",
      {
        data: {

          role_id:
            roleId,

          permission_id:
            permissionId,

        },
      }
    );


  return res.data;

}


/* ===========================================================
 * TOGGLE PERMISSION
 *
 * assigned = true
 *   → remove
 *
 * assigned = false
 *   → assign
 * =========================================================== */

export async function togglePermission(
  roleId: string,
  permissionId: number,
  assigned: boolean
) {

  if (assigned) {

    return removePermission(
      roleId,
      permissionId
    );

  }


  return assignPermission(
    roleId,
    permissionId
  );

}
