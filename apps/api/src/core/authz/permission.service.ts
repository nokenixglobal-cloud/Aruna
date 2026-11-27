//=================================================
// apps/api/src/core/authz/permission.service.ts
//=================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

export interface PermissionContext {
  userId: string;
  featureKey: string;
  action: string;

  companyId?: string | null;
  tenantId?: string | null;
}

@Injectable()
export class PermissionService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // =================================================
  // CHECK PERMISSION
  // =================================================

  async hasPermission(
    context: PermissionContext,
  ): Promise<boolean> {
    const {
      userId,
      featureKey,
      action,
      companyId,
      tenantId,
    } = context;

    if (
      !userId ||
      !featureKey ||
      !action
    ) {
      return false;
    }

    const result =
      await this.pool.query(
        `
        SELECT 1

        FROM core.user_roles ur

        LEFT JOIN core.roles r
          ON r.id = ur.role_id
          AND r.is_active = true

        LEFT JOIN core.role_scopes global_scope
          ON global_scope.id = r.scope_id
          AND global_scope.is_active = true

        LEFT JOIN core.company_roles cr
          ON cr.id = ur.company_role_id
          AND cr.is_active = true

        LEFT JOIN core.role_scopes company_scope
          ON company_scope.id = cr.scope_id
          AND company_scope.is_active = true

        WHERE
          ur.user_id = $1::uuid

          AND
          (
            /*
             * =========================================
             * COMPANY ROLE
             *
             * Permission berasal dari:
             *
             * core.company_role_permissions
             *
             * dan WAJIB company_id cocok.
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.company_role_permissions crp

              INNER JOIN core.permissions p
                ON p.id = crp.permission_id
                AND p.is_active = true

              WHERE
                crp.company_role_id =
                  ur.company_role_id

                AND p.feature_key =
                  $2

                AND p.action =
                  $3

                AND ur.company_role_id IS NOT NULL

                AND company_scope.name =
                  'company'

                AND $4::uuid IS NOT NULL

                AND cr.company_id =
                  $4::uuid
            )

            OR

            /*
             * =========================================
             * GLOBAL CATALOG ROLE WITH COMPANY SCOPE
             *
             * Company membership is enforced by matching
             * the authenticated user's company_id.
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              INNER JOIN core.users role_user
                ON role_user.id = ur.user_id

              INNER JOIN core.permissions p
                ON p.id = rp.permission_id
                AND p.is_active = true

              WHERE
                rp.role_id = ur.role_id
                AND p.feature_key = $2
                AND p.action = $3
                AND ur.role_id IS NOT NULL
                AND global_scope.name = 'company'
                AND $4::uuid IS NOT NULL
                AND role_user.company_id = $4::uuid
            )

            OR

            /*
             * =========================================
             * TENANT ROLE
             *
             * Permission berasal dari:
             *
             * core.role_permissions
             *
             * dan WAJIB tenant_id cocok.
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              INNER JOIN core.permissions p
                ON p.id = rp.permission_id
                AND p.is_active = true

              WHERE
                rp.role_id =
                  ur.role_id

                AND p.feature_key =
                  $2

                AND p.action =
                  $3

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'tenant'

                AND $5::uuid IS NOT NULL

                AND ur.tenant_id =
                  $5::uuid

                -- Tenant role permissions are only effective when the menu
                -- itself is enabled in the shared Tenant base menu or the
                -- Tenant's selected business field.
                AND EXISTS (
                  SELECT 1
                  FROM core.menus tenant_menu
                  WHERE tenant_menu.permission_key = p.feature_key
                    AND tenant_menu.is_active = true
                    AND tenant_menu.is_visible = true
                    AND (
                      EXISTS (
                        SELECT 1
                        FROM core.menu_tenant mt
                        WHERE mt.menu_id = tenant_menu.id
                      )
                      OR EXISTS (
                        SELECT 1
                        FROM core.menu_bidang_usaha mbu
                        WHERE mbu.menu_id = tenant_menu.id
                          AND mbu.bidang_usaha_id = (
                            SELECT tenant.bidang_usaha_id
                            FROM core.tenants tenant
                            WHERE tenant.id = $5::uuid
                          )
                      )
                    )
                    AND EXISTS (
                      SELECT 1
                      FROM core.tenants tenant
                      WHERE tenant.id = $5::uuid
                    )
                )
            )

            OR

            /*
             * =========================================
             * SYSTEM ROLE
             *
             * Tidak terikat company / tenant.
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              INNER JOIN core.permissions p
                ON p.id = rp.permission_id
                AND p.is_active = true

              WHERE
                rp.role_id =
                  ur.role_id

                AND p.feature_key =
                  $2

                AND p.action =
                  $3

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'system'
            )

            OR

            /*
             * =========================================
             * PUBLIC ROLE
             *
             * Tidak terikat company / tenant.
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              INNER JOIN core.permissions p
                ON p.id = rp.permission_id
                AND p.is_active = true

              WHERE
                rp.role_id =
                  ur.role_id

                AND p.feature_key =
                  $2

                AND p.action =
                  $3

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'public'
            )
          )

        LIMIT 1
        `,
        [
          userId,
          featureKey,
          action,
          companyId ?? null,
          tenantId ?? null,
        ],
      );

    return result.rowCount > 0;
  }

  // =================================================
  // GET USER PERMISSIONS
  // =================================================

  async getUserPermissions(
    userId: string,
    companyId?: string | null,
    tenantId?: string | null,
  ) {
    const result =
      await this.pool.query(
        `
        SELECT DISTINCT
          p.id,
          p.feature_key,
          p.action

        FROM core.user_roles ur

        LEFT JOIN core.roles r
          ON r.id = ur.role_id
          AND r.is_active = true

        LEFT JOIN core.role_scopes global_scope
          ON global_scope.id = r.scope_id
          AND global_scope.is_active = true

        LEFT JOIN core.company_roles cr
          ON cr.id = ur.company_role_id
          AND cr.is_active = true

        LEFT JOIN core.role_scopes company_scope
          ON company_scope.id = cr.scope_id
          AND company_scope.is_active = true

        INNER JOIN core.permissions p
          ON p.is_active = true

        WHERE
          ur.user_id = $1::uuid

          AND
          (
            /*
             * =========================================
             * COMPANY ROLE
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.company_role_permissions crp

              WHERE
                crp.company_role_id =
                  ur.company_role_id

                AND crp.permission_id =
                  p.id

                AND ur.company_role_id IS NOT NULL

                AND company_scope.name =
                  'company'

                AND $2::uuid IS NOT NULL

                AND cr.company_id =
                  $2::uuid
            )

            OR

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              INNER JOIN core.users role_user
                ON role_user.id = ur.user_id

              WHERE
                rp.role_id = ur.role_id
                AND rp.permission_id = p.id
                AND ur.role_id IS NOT NULL
                AND global_scope.name = 'company'
                AND $2::uuid IS NOT NULL
                AND role_user.company_id = $2::uuid
            )

            OR

            /*
             * =========================================
             * TENANT ROLE
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              WHERE
                rp.role_id =
                  ur.role_id

                AND rp.permission_id =
                  p.id

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'tenant'

                AND $3::uuid IS NOT NULL

                AND ur.tenant_id =
                  $3::uuid
            )

            OR

            /*
             * =========================================
             * SYSTEM ROLE
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              WHERE
                rp.role_id =
                  ur.role_id

                AND rp.permission_id =
                  p.id

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'system'
            )

            OR

            /*
             * =========================================
             * PUBLIC ROLE
             * =========================================
             */

            EXISTS (
              SELECT 1

              FROM core.role_permissions rp

              WHERE
                rp.role_id =
                  ur.role_id

                AND rp.permission_id =
                  p.id

                AND ur.role_id IS NOT NULL

                AND global_scope.name =
                  'public'
            )
          )

        ORDER BY
          p.feature_key,
          p.action
        `,
        [
          userId,
          companyId ?? null,
          tenantId ?? null,
        ],
      );

    return result.rows;
  }
}
