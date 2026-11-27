//==============================================================
// apps\api\src\company-hrd\team\repositories\team.repository.ts
//==============================================================

import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

import { MenuService } from '../../../core/base-menus/menu.service';
import { ApprovalEngineService } from '../../../core/approval-engine/approval-engine.service';

function mergeMenuTrees(trees: any[][]): any[] {
  const merge = (target: any[], source: any[]): any[] => {
    const byId = new Map<string, any>();
    target.forEach((menu) => byId.set(String(menu.id), menu));
    for (const menu of source) {
      const id = String(menu.id);
      const existing = byId.get(id);
      if (existing) {
        const existingScope = String(existing.menu_scope ?? '');
        const incomingScope = String(menu.menu_scope ?? '');
        if (
          (existingScope === 'company' && incomingScope === 'unit')
          || (existingScope === 'unit' && incomingScope === 'company')
          || existingScope === 'both'
        ) {
          existing.menu_scope = 'both';
        }
        existing.children = merge(existing.children ?? [], menu.children ?? []);
      } else {
        byId.set(id, {
          ...menu,
          children: merge([], menu.children ?? []),
        });
      }
    }
    return [...byId.values()].sort((a, b) => Number(a.order_number ?? 0) - Number(b.order_number ?? 0));
  };

  return trees.reduce((merged, tree) => merge(merged, tree), [] as any[]);
}

function withoutEmployeeMenus(menus: any[]): any[] {
  return menus
    .filter((menu) => {
      const key = String(menu?.key ?? '').trim().toLowerCase().replace(/_/g, '-');
      const label = String(menu?.label ?? '').trim().toLowerCase();
      const route = String(menu?.route ?? '').trim().toLowerCase();
      return key !== 'employee' && label !== 'employee' && !/(?:^|\/)employee(?:\/|$)/i.test(route);
    })
    .map((menu) => ({ ...menu, children: withoutEmployeeMenus(menu.children ?? []) }));
}

function normalizePermissionConfig(value: any) {
  if (Array.isArray(value)) {
    return { company: value.map(String), units: [] as { unit_id: string; permission_keys: string[] }[] };
  }
  const company = Array.isArray(value?.company) ? value.company.map(String) : [];
  const units = Array.isArray(value?.units)
    ? value.units.map((unit: any) => ({
        unit_id: String(unit?.unit_id ?? ''),
        permission_keys: Array.isArray(unit?.permission_keys) ? unit.permission_keys.map(String) : [],
      })).filter((unit: any) => unit.unit_id)
    : Object.entries(value?.units ?? {}).map(([unit_id, permission_keys]) => ({
        unit_id,
        permission_keys: Array.isArray(permission_keys) ? permission_keys.map(String) : [],
      }));
  return { company, units };
}

@Injectable()
export class TeamRepository {
  constructor(
    private readonly ds: DataSource,
    private readonly menuService: MenuService,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* ============================================================
     LIST TEAM ACCESS
  ============================================================ */

  async listAccess(
    companyId: string,
  ) {
    const rows =
      await this.ds.query(
        `
        SELECT

          mp.id AS manpower_id,
          mp.nama,
          mp.email,
          mp.no_hp,
          mp.jabatan_id,
          mp.unit_usaha_id,
          mp.penempatan_type,
          mp.status AS manpower_status,
          mp.created_at,
          mp.updated_at,

          cj.name AS jabatan_name,

          CASE
            WHEN mp.penempatan_type = 'company'
              THEN 'Kantor Pusat'

            WHEN mp.penempatan_type = 'unit'
              THEN cu.unit_name

            ELSE 'Belum ditempatkan'
          END AS penempatan_name,

          mp.user_id,

          u.status_aktif,
          u.is_admin,
          u.first_login,

          COALESCE(
            ARRAY_AGG(
              DISTINCT r.name
            ) FILTER (
              WHERE r.id IS NOT NULL
            ),
            ARRAY[]::text[]
          ) AS global_roles,

          COALESCE(
            JSONB_AGG(
              DISTINCT JSONB_BUILD_OBJECT(
                'id', r.id,
                'name', r.name,
                'scope_code', rs_global.code,
                'kind', 'global'
              )
            ) FILTER (
              WHERE r.id IS NOT NULL
            ),
            '[]'::jsonb
          ) AS global_role_assignments,

          COALESCE(
            JSONB_AGG(
              DISTINCT JSONB_BUILD_OBJECT(
                'id', cr.id,
                'name', cr.name,
                'description', cr.description,
                'scope_id', cr.scope_id,
                'scope_code', rs.code
              )
            ) FILTER (
              WHERE cr.id IS NOT NULL
            ),
            '[]'::jsonb
          ) AS company_roles,

          COALESCE((
            SELECT JSONB_AGG(permission_row.permission_data)
            FROM (
              SELECT JSONB_BUILD_OBJECT(
                'id', cp.id,
                'feature_key', cp.feature_key,
                'action', cp.action,
                'scope', 'company',
                'unit_uuid', NULL
              ) AS permission_data
              FROM core.user_permissions up_company
              INNER JOIN core.permissions cp ON cp.id = up_company.permission_id
              WHERE up_company.user_id = u.id

              UNION ALL

              SELECT JSONB_BUILD_OBJECT(
                'id', up.id,
                'feature_key', up.feature_key,
                'action', up.action,
                'scope', 'unit',
                'unit_uuid', uup.unit_uuid
              ) AS permission_data
              FROM core.user_unit_permissions uup
              INNER JOIN core.permissions up ON up.id = uup.permission_id
              WHERE uup.user_id = u.id
                AND uup.company_id = mp.company_id
            ) permission_row
          ), '[]'::jsonb) AS permissions

        FROM companies.company_manpower mp

        LEFT JOIN core.users u
          ON u.id = mp.user_id

        LEFT JOIN core.user_roles ur_global
          ON ur_global.user_id = u.id
         AND ur_global.role_id IS NOT NULL

        LEFT JOIN core.roles r
          ON r.id = ur_global.role_id

        LEFT JOIN core.role_scopes rs_global
          ON rs_global.id = r.scope_id

        LEFT JOIN core.user_roles ur_company
          ON ur_company.user_id = u.id
         AND ur_company.company_role_id IS NOT NULL

        LEFT JOIN core.company_roles cr
          ON cr.id = ur_company.company_role_id
         AND cr.company_id = mp.company_id

        LEFT JOIN core.role_scopes rs
          ON rs.id = cr.scope_id

        LEFT JOIN companies.company_jabatan cj
          ON cj.id = mp.jabatan_id

        LEFT JOIN companies.company_units cu
          ON cu.unit_uuid = mp.unit_usaha_id

        WHERE
          mp.company_id = $1
          AND mp.employment_status = 'active'

        GROUP BY
          mp.id,
          mp.nama,
          mp.email,
          mp.no_hp,
          mp.jabatan_id,
          mp.unit_usaha_id,
          mp.penempatan_type,
          mp.status,
          mp.created_at,
          mp.updated_at,
          cj.name,
          cu.unit_name,
          mp.user_id,
          u.id,
          u.status_aktif,
          u.is_admin,
          u.first_login

        ORDER BY
          mp.created_at DESC
        `,
        [companyId],
      );

    const members =
      rows.map(
        (row: any) => {
          const globalRoles =
            Array.isArray(
              row.global_roles,
            )
              ? row.global_roles
              : [];

          const companyRoles =
            Array.isArray(
              row.company_roles,
            )
              ? row.company_roles
              : [];

          const globalRoleAssignments =
            Array.isArray(row.global_role_assignments)
              ? row.global_role_assignments
              : [];

          const permissions =
            Array.isArray(
              row.permissions,
            )
              ? row.permissions
              : [];

          const companyRoleAssignments = companyRoles
            .filter((role: any) => Boolean(role?.name))
            .map((role: any) => ({
              id: role?.id ? String(role.id) : null,
              name: String(role.name),
              scope_code: role?.scope_code ?? null,
              kind: 'company',
            }));

          const roleAssignments = [
            ...globalRoleAssignments,
            ...companyRoleAssignments,
          ].filter((role: any) => Boolean(role?.name));

          const roles = roleAssignments.map(
            (role: any) => role.name,
          );

          const hasAccount =
            Boolean(row.user_id);

          const hasCompanyRole =
            companyRoles.length > 0;

          const hasAccess =
            row.manpower_status ===
              'approved' &&
            hasAccount &&
            hasCompanyRole &&
            permissions.length > 0 &&
            (
              row.penempatan_type ===
                'company' ||
              row.penempatan_type ===
                'unit'
            );

          let accessStatus:
            | 'active'
            | 'inactive'
            | 'no_access';

          if (!hasAccount) {
            accessStatus = 'no_access';
          } else if (
            Number(row.status_aktif) === 0
          ) {
            accessStatus = 'inactive';
          } else {
            accessStatus = 'active';
          }

          return {
            manpower_id:
              String(row.manpower_id),

            nama:
              row.nama ?? '',

            email:
              row.email ?? '',

            no_hp:
              row.no_hp ?? null,

            jabatan_id:
              row.jabatan_id
                ? String(row.jabatan_id)
                : null,

            jabatan_name:
              row.jabatan_name ?? null,

            unit_usaha_id:
              row.unit_usaha_id
                ? String(row.unit_usaha_id)
                : null,

            penempatan_type:
              row.penempatan_type ?? null,

            penempatan_name:
              row.penempatan_name ?? null,

            manpower_status:
              row.manpower_status ?? null,

            user_id:
              row.user_id
                ? String(row.user_id)
                : null,

            status_aktif:
              row.status_aktif ?? null,

            is_admin:
              Boolean(row.is_admin),

            first_login:
              Boolean(row.first_login),

            roles,

            role_assignments:
              roleAssignments,

            global_roles:
              globalRoles,

            company_roles:
              companyRoles.map(
                (role: any) => ({
                  id:
                    role?.id
                      ? String(role.id)
                      : null,

                  name:
                    role?.name ?? '',

                  description:
                    role?.description ?? null,

                  scope_id:
                    role?.scope_id
                      ? String(
                          role.scope_id,
                        )
                      : null,

                  scope_code:
                    role?.scope_code ?? null,
                }),
              ),

            permissions,

            has_account:
              hasAccount,

            has_employee_role:
              roleAssignments.some(
                (role: any) =>
                  role?.kind === 'global' &&
                  ['staff', 'employee'].includes(
                    String(role?.name ?? '').trim().toLowerCase(),
                  ) &&
                  String(role?.scope_code ?? '').trim().toUpperCase() === 'COMPANY',
              ),

            has_company_role:
              hasCompanyRole,

            has_access:
              hasAccess,

            access_status:
              accessStatus,

            created_at:
              row.created_at ?? null,

            updated_at:
              row.updated_at ?? null,
          };
        },
      );

    const companyMembers =
      members.filter(
        (member: any) =>
          member.penempatan_type ===
          'company',
      );

    const unitMembers =
      members.filter(
        (member: any) =>
          member.penempatan_type ===
          'unit',
      );

    const groups: any[] = [];

    if (
      companyMembers.length > 0
    ) {
      groups.push({
        id:
          `company-${companyId}`,

        name:
          'Company',

        placement_type:
          'company',

        company_id:
          String(companyId),

        unit_id:
          null,

        bidang_usaha_id:
          null,

        company_type_kode:
          null,

        members:
          companyMembers,

        total_members:
          companyMembers.length,

        total_with_access:
          companyMembers.filter(
            (member: any) =>
              member.has_access,
          ).length,

        total_without_access:
          companyMembers.filter(
            (member: any) =>
              !member.has_access,
          ).length,
      });
    }

    const unitIds =
      Array.from(
        new Set(
          unitMembers
            .map(
              (member: any) =>
                member.unit_usaha_id,
            )
            .filter(Boolean),
        ),
      );

    if (
      unitIds.length > 0
    ) {
      const units =
        await this.ds.query(
          `
          SELECT
            cu.unit_uuid,
            cu.unit_name,
            cu.bidang_usaha_id
          FROM companies.company_units cu
          WHERE
            cu.unit_uuid = ANY($1::uuid[])
            AND cu.company_id = $2
          ORDER BY
            cu.unit_name ASC
          `,
          [
            unitIds,
            companyId,
          ],
        );

      for (
        const unit of units
      ) {
        const unitMembersForGroup =
          unitMembers.filter(
            (member: any) =>
              String(
                member.unit_usaha_id,
              ) ===
              String(
                unit.unit_uuid,
              ),
          );

        if (
          unitMembersForGroup.length ===
          0
        ) {
          continue;
        }

        groups.push({
          id:
            `unit-${unit.unit_uuid}`,

          name:
            unit.unit_name ??
            'Unit Usaha',

          placement_type:
            'unit',

          company_id:
            String(companyId),

          unit_id:
            String(unit.unit_uuid),

          bidang_usaha_id:
            unit.bidang_usaha_id
              ? String(
                  unit.bidang_usaha_id,
                )
              : null,

          company_type_kode:
            null,

          members:
            unitMembersForGroup,

          total_members:
            unitMembersForGroup.length,

          total_with_access:
            unitMembersForGroup.filter(
              (member: any) =>
                member.has_access,
            ).length,

          total_without_access:
            unitMembersForGroup.filter(
              (member: any) =>
                !member.has_access,
            ).length,
        });
      }
    }

    return groups;
  }

  /* ============================================================
     CREATE TEAM ACCESS

     PENTING:
     - Tidak membuat core.users.
     - Tidak membuat password.
     - Tidak mengaktifkan akun.
     - Manpower WAJIB sudah approved.
     - Manpower WAJIB sudah memiliki user_id.
     - Role wajib COMPANY scope.
  ============================================================ */

  async submitAccessRequest(
    companyId: string,
    requestedBy: string,
    dto: any,
    action: 'create' | 'update',
  ) {
    return this.ds.transaction(async (manager) => {
      const manpowerRows = await manager.query(
        `
        SELECT mp.id, mp.user_id, mp.jabatan_id, mp.status,
               mp.nama, mp.email, mp.penempatan_type, mp.unit_usaha_id
        FROM companies.company_manpower mp
        INNER JOIN core.users u
          ON u.id = mp.user_id
         AND u.company_id = mp.company_id
        WHERE mp.id = $1::uuid
          AND mp.company_id = $2::uuid
          AND mp.status = 'approved'
          AND mp.employment_status = 'active'
        FOR UPDATE OF mp
        `,
        [dto.manpower_id, companyId],
      );
      const manpower = manpowerRows[0];
      if (!manpower?.user_id) throw new Error('Manpower tidak ditemukan atau belum memiliki akun yang disetujui');

      const pendingRows = await manager.query(
        `SELECT id FROM companies.company_team_access_requests
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid AND status = 'pending'
         LIMIT 1 FOR UPDATE`,
        [companyId, dto.manpower_id],
      );
      if (pendingRows.length) throw new Error('Permintaan perubahan akses karyawan ini masih menunggu approval');

      const roleRows = await manager.query(
        `SELECT cr.id, cr.jabatan_id FROM core.company_roles cr
         INNER JOIN core.role_scopes rs ON rs.id = cr.scope_id
         INNER JOIN companies.company_jabatan cj
           ON cj.company_id = cr.company_id
         INNER JOIN companies.company_manpower mp
           ON mp.id = $3::uuid AND mp.company_id = cr.company_id
         WHERE cr.id = $1::uuid AND cr.company_id = $2::uuid
           AND cr.is_active = true AND UPPER(TRIM(rs.code)) = 'COMPANY'
           AND cj.id = mp.jabatan_id
           AND (cr.jabatan_id = mp.jabatan_id OR
             (cr.jabatan_id IS NULL AND LOWER(TRIM(cr.name)) = LOWER(TRIM(cj.name))))
           AND rs.is_active = true LIMIT 1`,
        [dto.company_role_id, companyId, dto.manpower_id],
      );
      if (!roleRows.length) throw new Error('Role Company tidak ditemukan');

      const requestRows = await manager.query(
        `INSERT INTO companies.company_team_access_requests
          (company_id, manpower_id, requested_by, action, company_role_id, permissions)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5::uuid, $6::jsonb)
         RETURNING id, company_id, manpower_id, action, company_role_id, permissions, status, created_at`,
        [companyId, dto.manpower_id, requestedBy, action, dto.company_role_id, JSON.stringify(dto.permissions ?? [])],
      );
      const request = requestRows[0];

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/pengaturan/team-access'
         ORDER BY is_base_menu DESC, order_number ASC
         LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) throw new BadRequestException('Menu Pengguna & Akses tidak ditemukan pada konfigurasi menu Company');

      const context = {
        company_id: companyId,
        menu_id: String(menuId),
        reference_id: String(request.id),
        requester_id: requestedBy,
      };
      const approval = await this.approvalEngine.startApproval(context, undefined, manager);

      if (!approval.required) {
        await this.approvalEngine.processWithoutApproval(context, manager);
      }

      return {
        ok: true,
        approval_id: approval.request_id ?? null,
        approval_request_id: approval.request_id ?? null,
        approval_required: approval.required,
        request_id: String(request.id),
        status: approval.required ? 'pending' : 'approved',
        manpower_id: String(manpower.id),
        user_id: String(manpower.user_id),
        email: String(manpower.email ?? ''),
        message: approval.required
          ? 'Permintaan Akses Tim dikirim untuk persetujuan'
          : 'Akses Tim berhasil diterapkan langsung sesuai konfigurasi approval',
      };
    });
  }

  async getAccessRequest(companyId: string, requestId: string) {
    const rows = await this.ds.query(
      `SELECT r.id, r.company_id, r.manpower_id, r.action, r.company_role_id,
              r.permissions, r.status, r.created_at, mp.nama AS manpower_name,
              mp.email, mp.jabatan_id, cj.name AS jabatan_name,
              cr.name AS company_role_name
       FROM companies.company_team_access_requests r
       INNER JOIN companies.company_manpower mp ON mp.id = r.manpower_id
       LEFT JOIN companies.company_jabatan cj ON cj.id = mp.jabatan_id
       LEFT JOIN core.company_roles cr ON cr.id = r.company_role_id
       WHERE r.id = $1::uuid AND r.company_id = $2::uuid
       LIMIT 1`,
      [requestId, companyId],
    );
    if (!rows.length) throw new Error('Permintaan Akses Tim tidak ditemukan');
    return rows[0];
  }

  async createAccess(
    companyId: string,
    dto: any,
  ) {
    return this.ds.transaction(
      async manager => {

        /* ======================================================
           1. MANPOWER
        ====================================================== */

        const manpowerRows =
          await manager.query(
            `
            SELECT
              id,
              nama,
              email,
              user_id,
              jabatan_id,
              unit_usaha_id,
              penempatan_type,
              status
            FROM companies.company_manpower
            WHERE
              id = $1
              AND company_id = $2
            LIMIT 1
            `,
            [
              dto.manpower_id,
              companyId,
            ],
          );

        if (
          !manpowerRows.length
        ) {
          throw new Error(
            'Manpower tidak ditemukan',
          );
        }

        const manpower =
          manpowerRows[0];

        /* ======================================================
           2. MANPOWER HARUS APPROVED
        ====================================================== */

        if (
          String(
            manpower.status ?? '',
          )
            .trim()
            .toLowerCase() !==
          'approved'
        ) {
          throw new Error(
            'Manpower belum disetujui',
          );
        }

        /* ======================================================
           3. USER HARUS SUDAH DIBUAT
           
           Pembuatan user dilakukan saat
           approval manpower.
        ====================================================== */

        if (!manpower.user_id) {
          throw new Error(
            'Akun karyawan belum tersedia',
          );
        }

        const userId =
          String(
            manpower.user_id,
          );

        /* ======================================================
           4. VALIDASI USER MILIK COMPANY
        ====================================================== */

        const userRows =
          await manager.query(
            `
            SELECT
              id,
              company_id,
              status_aktif
            FROM core.users
            WHERE
              id = $1
              AND company_id = $2
            LIMIT 1
            `,
            [
              userId,
              companyId,
            ],
          );

        if (
          !userRows.length
        ) {
          throw new Error(
            'Akun karyawan tidak termasuk Company ini',
          );
        }

        /* ======================================================
           5. PLACEMENT
        ====================================================== */

        const placementType =
          String(
            manpower.penempatan_type ??
              '',
          )
            .trim()
            .toLowerCase();

        if (
          placementType !== 'company' &&
          placementType !== 'unit'
        ) {
          throw new Error(
            'Placement manpower tidak valid',
          );
        }

        /* ======================================================
           6. COMPANY ROLE
        ====================================================== */

        const companyRoleId =
          String(
            dto.company_role_id ?? '',
          ).trim();

        if (
          !companyRoleId
        ) {
          throw new Error(
            'Role wajib dipilih',
          );
        }

        const companyRoleRows =
          await manager.query(
            `
            SELECT
              cr.id,
              cr.company_id,
              cr.name,
              cr.scope_id,
              rs.code AS scope_code
            FROM core.company_roles cr

            INNER JOIN core.role_scopes rs
              ON rs.id = cr.scope_id

            WHERE
              cr.id = $1
              AND cr.company_id = $2
              AND cr.is_active = true
              AND rs.code = 'COMPANY'
              AND rs.is_active = true

            LIMIT 1
            `,
            [
              companyRoleId,
              companyId,
            ],
          );

        if (
          !companyRoleRows.length
        ) {
          throw new Error(
            'Role Company tidak ditemukan',
          );
        }

        const selectedCompanyRole =
          companyRoleRows[0];

        /* ======================================================
           7. VALIDASI UNIT
        ====================================================== */

        let unitUuid:
          | string
          | null = null;

        if (
          placementType === 'unit'
        ) {
          if (
            !manpower.unit_usaha_id
          ) {
            throw new Error(
              'Unit manpower tidak valid',
            );
          }

          const unitRows =
            await manager.query(
              `
              SELECT
                unit_uuid
              FROM companies.company_units
              WHERE
                unit_uuid = $1
                AND company_id = $2
              LIMIT 1
              `,
              [
                manpower.unit_usaha_id,
                companyId,
              ],
            );

          if (
            !unitRows.length
          ) {
            throw new Error(
              'Unit manpower tidak termasuk Company',
            );
          }

          unitUuid =
            String(
              unitRows[0].unit_uuid,
            );
        }

        /* ======================================================
           8. REMOVE EXISTING COMPANY ROLE
           
           Global role TIDAK disentuh.
        ====================================================== */

        await manager.query(
          `
          DELETE FROM core.user_roles
          WHERE
            user_id = $1
            AND company_role_id IN (
              SELECT id
              FROM core.company_roles
              WHERE company_id = $2
            )
          `,
          [
            userId,
            companyId,
          ],
        );

        /* ======================================================
           9. INSERT COMPANY ROLE
        ====================================================== */

        await manager.query(
          `
          INSERT INTO core.user_roles
          (
            user_id,
            company_role_id,
            tenant_id,
            unit_uuid
          )
          VALUES
          (
            $1,
            $2,
            NULL,
            $3
          )
          `,
          [
            userId,
            selectedCompanyRole.id,
            unitUuid,
          ],
        );

        /* ======================================================
           10. CLEAR PERMISSIONS
        ====================================================== */

        await manager.query(
          `
          DELETE FROM core.user_permissions
          WHERE
            user_id = $1
          `,
          [userId],
        );
        await manager.query(
          `DELETE FROM core.user_unit_permissions WHERE user_id = $1 AND company_id = $2`,
          [userId, companyId],
        );

        /* ======================================================
           11. INSERT PERMISSIONS
        ====================================================== */

        await this.insertPermissions(
          manager,
          userId,
          companyId,
          dto.permissions,
        );

        /* ======================================================
           12. RETURN
        ====================================================== */

        return {
          ok: true,

          manpower_id:
            String(manpower.id),

          user_id:
            userId,

          company_role_id:
            String(
              selectedCompanyRole.id,
            ),

          company_role_name:
            selectedCompanyRole.name,

          email:
            manpower.email,

          message:
            'Akses Team berhasil dibuat',
        };
      },
    );
  }

  /* ============================================================
     UPDATE TEAM ACCESS
  ============================================================ */

  async updateAccess(
    companyId: string,
    manpowerId: string,
    dto: any,
  ) {
    return this.ds.transaction(
      async manager => {

        const rows =
          await manager.query(
            `
            SELECT
              mp.id,
              mp.user_id,
              mp.unit_usaha_id,
              mp.penempatan_type,
              mp.status
            FROM companies.company_manpower mp
            WHERE
              mp.id = $1
              AND mp.company_id = $2
            LIMIT 1
            `,
            [
              manpowerId,
              companyId,
            ],
          );

        if (
          !rows.length
        ) {
          throw new Error(
            'Manpower tidak ditemukan',
          );
        }

        const manpower =
          rows[0];

        if (
          String(
            manpower.status ?? '',
          )
            .trim()
            .toLowerCase() !==
          'approved'
        ) {
          throw new Error(
            'Manpower belum disetujui',
          );
        }

        if (
          !manpower.user_id
        ) {
          throw new Error(
            'Akun belum tersedia',
          );
        }

        const userId =
          String(
            manpower.user_id,
          );

        const userRows =
          await manager.query(
            `
            SELECT
              id
            FROM core.users
            WHERE
              id = $1
              AND company_id = $2
            LIMIT 1
            `,
            [
              userId,
              companyId,
            ],
          );

        if (
          !userRows.length
        ) {
          throw new Error(
            'Akun karyawan tidak termasuk Company ini',
          );
        }

        /* ======================================================
           UPDATE JABATAN
        ====================================================== */

        if (
          dto.jabatan_id
        ) {
          await manager.query(
            `
            UPDATE companies.company_manpower
            SET
              jabatan_id = $1
            WHERE
              id = $2
              AND company_id = $3
            `,
            [
              dto.jabatan_id,
              manpowerId,
              companyId,
            ],
          );
        }

        /* ======================================================
           UPDATE COMPANY ROLE
        ====================================================== */

        if (
          dto.company_role_id !==
          undefined
        ) {
          const companyRoleId =
            String(
              dto.company_role_id ?? '',
            ).trim();

          if (
            !companyRoleId
          ) {
            throw new Error(
              'Role wajib dipilih',
            );
          }

          const roleRows =
            await manager.query(
              `
              SELECT
                cr.id,
                cr.company_id,
                cr.name,
                cr.scope_id
              FROM core.company_roles cr

              INNER JOIN core.role_scopes rs
                ON rs.id = cr.scope_id

              WHERE
                cr.id = $1
                AND cr.company_id = $2
                AND cr.is_active = true
                AND rs.code = 'COMPANY'
                AND rs.is_active = true

              LIMIT 1
              `,
              [
                companyRoleId,
                companyId,
              ],
            );

          if (
            !roleRows.length
          ) {
            throw new Error(
              'Role Company tidak ditemukan',
            );
          }

          let unitUuid:
            | string
            | null = null;

          const placementType =
            String(
              manpower.penempatan_type ??
                '',
            )
              .trim()
              .toLowerCase();

          if (
            placementType !== 'company' &&
            placementType !== 'unit'
          ) {
            throw new Error(
              'Placement manpower tidak valid',
            );
          }

          if (
            placementType === 'unit'
          ) {
            if (
              !manpower.unit_usaha_id
            ) {
              throw new Error(
                'Unit manpower tidak valid',
              );
            }

            const unitRows =
              await manager.query(
                `
                SELECT
                  unit_uuid
                FROM companies.company_units
                WHERE
                  unit_uuid = $1
                  AND company_id = $2
                LIMIT 1
                `,
                [
                  manpower.unit_usaha_id,
                  companyId,
                ],
              );

            if (
              !unitRows.length
            ) {
              throw new Error(
                'Unit manpower tidak termasuk Company',
              );
            }

            unitUuid =
              String(
                unitRows[0].unit_uuid,
              );
          }

          await manager.query(
            `
            DELETE FROM core.user_roles
            WHERE
              user_id = $1
              AND company_role_id IN (
                SELECT id
                FROM core.company_roles
                WHERE company_id = $2
              )
            `,
            [
              userId,
              companyId,
            ],
          );

          await manager.query(
            `
            INSERT INTO core.user_roles
            (
              user_id,
              company_role_id,
              tenant_id,
              unit_uuid
            )
            VALUES
            (
              $1,
              $2,
              NULL,
              $3
            )
            `,
            [
              userId,
              roleRows[0].id,
              unitUuid,
            ],
          );
        }

        /* ======================================================
           UPDATE PERMISSIONS
        ====================================================== */

        if (
          dto.permissions !==
          undefined
        ) {
          await manager.query(
            `
            DELETE FROM core.user_permissions
            WHERE
              user_id = $1
            `,
            [userId],
          );
          await manager.query(
            `DELETE FROM core.user_unit_permissions WHERE user_id = $1 AND company_id = $2`,
            [userId, companyId],
          );

          await this.insertPermissions(
            manager,
            userId,
            companyId,
            dto.permissions,
          );
        }

        return {
          ok: true,

          manpower_id:
            String(manpowerId),

          user_id:
            userId,

          message:
            'Akses berhasil diperbarui',
        };
      },
    );
  }

  /* ============================================================
     INSERT PERMISSIONS
  ============================================================ */

  private async insertPermissions(
    manager: any,
    userId: string,
    companyId: string,
    permissions: any,
  ) {
    const config = normalizePermissionConfig(permissions);

    const uniquePermissions =
      Array.from(
        new Set(
          config.company
            .filter(Boolean)
            .map(
              (key: any) =>
                String(key).trim(),
            )
            .filter(Boolean),
        ),
      );

    for (
      const permissionKey of
        uniquePermissions
    ) {
      const permissionRows =
        await manager.query(
          `
          SELECT
            id
          FROM core.permissions
          WHERE
            feature_key = $1
            AND is_active = true
          `,
          [permissionKey],
        );

      for (
        const permission of
          permissionRows
      ) {
        await manager.query(
          `
          INSERT INTO core.user_permissions
          (
            user_id,
            permission_id
          )
          VALUES
          (
            $1,
            $2
          )
          ON CONFLICT DO NOTHING
          `,
          [
            userId,
            permission.id,
          ],
        );
      }
    }

    for (const unit of config.units) {
      const validUnit = await manager.query(
        `SELECT 1 FROM companies.company_units WHERE unit_uuid = $1::uuid AND company_id = $2::uuid LIMIT 1`,
        [unit.unit_id, companyId],
      );
      if (!validUnit.length) throw new Error('Unit izin menu tidak termasuk Company ini');

      for (const featureKey of [...new Set(unit.permission_keys.map((key) => key.trim()).filter(Boolean))]) {
        await manager.query(
          `
          INSERT INTO core.user_unit_permissions (user_id, company_id, unit_uuid, permission_id)
          SELECT $1::uuid, $2::uuid, $3::uuid, p.id
          FROM core.permissions p
          WHERE p.feature_key = $4 AND p.is_active = true
          ON CONFLICT DO NOTHING
          `,
          [userId, companyId, unit.unit_id, featureKey],
        );
      }
    }
  }

  /* ============================================================
     USER BELONGS TO COMPANY
  ============================================================ */

  async userBelongsToCompany(
    userId: string,
    companyId: string,
  ) {
    const rows =
      await this.ds.query(
        `
        SELECT
          id
        FROM core.users
        WHERE
          id = $1
          AND company_id = $2
        LIMIT 1
        `,
        [
          userId,
          companyId,
        ],
      );

    return rows.length > 0;
  }

  /* ============================================================
     UNIT BELONGS TO COMPANY
  ============================================================ */

  async unitBelongsToCompany(
    unitId: string,
    companyId: string,
  ) {
    const rows =
      await this.ds.query(
        `
        SELECT
          unit_uuid
        FROM companies.company_units
        WHERE
          unit_uuid = $1
          AND company_id = $2
        LIMIT 1
        `,
        [
          unitId,
          companyId,
        ],
      );

    return rows.length > 0;
  }

  /* ============================================================
     REVOKE ACCESS
     
     Hanya mencabut Company Role.
     User tetap ada.
     Global role tetap ada.
  ============================================================ */

  async revokeAccess(
    userId: string,
    companyId?: string,
  ) {
    if (!companyId) {
      throw new Error(
        'Company tidak ditemukan',
      );
    }

    await this.ds.transaction(async (manager) => {
      await this.cancelPendingRequests(manager, userId, companyId, "Akses Company dicabut sebelum permintaan diproses.");
      await manager.query(
        `DELETE FROM core.user_roles
         WHERE user_id = $1::uuid
           AND company_role_id IN (SELECT id FROM core.company_roles WHERE company_id = $2::uuid)`,
        [userId, companyId],
      );
      await manager.query(`DELETE FROM core.user_permissions WHERE user_id = $1::uuid`, [userId]);
      await manager.query(`DELETE FROM core.user_unit_permissions WHERE user_id = $1::uuid AND company_id = $2::uuid`, [userId, companyId]);
    });

    return {
      ok: true,
    };
  }

  /* ============================================================
     TOGGLE ACTIVE
  ============================================================ */

  async toggleAccess(
    userId: string,
    companyId: string,
  ) {
    const newStatus = await this.ds.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT status_aktif FROM core.users WHERE id = $1::uuid AND company_id = $2::uuid FOR UPDATE`,
        [userId, companyId],
      );
      if (!rows.length) throw new Error('User tidak ditemukan');
      const nextStatus = Number(rows[0].status_aktif) === 1 ? 0 : 1;
      if (nextStatus === 0) {
        await this.cancelPendingRequests(manager, userId, companyId, "Akun dinonaktifkan sebelum permintaan akses diproses.");
      }
      await manager.query(`UPDATE core.users SET status_aktif = $1 WHERE id = $2::uuid`, [nextStatus, userId]);
      return nextStatus;
    });

    return {
      ok: true,
      status: newStatus,
    };
  }

  private async cancelPendingRequests(
    manager: EntityManager,
    userId: string,
    companyId: string,
    reason: string,
  ) {
    const manpowerRows = await manager.query(
      `SELECT id FROM companies.company_manpower WHERE user_id = $1::uuid AND company_id = $2::uuid`,
      [userId, companyId],
    );
    if (!manpowerRows.length) return;

    const menuRows = await manager.query(
      `SELECT id FROM core.menus
       WHERE LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/pengaturan/team-access'
       ORDER BY is_base_menu DESC, order_number ASC LIMIT 1`,
    );
    const menuId = menuRows?.[0]?.id;

    for (const manpower of manpowerRows) {
      const requests = await manager.query(
        `UPDATE companies.company_team_access_requests
         SET status = 'rejected', reviewed_by = NULL, reviewed_at = NOW(),
             review_note = $3, updated_at = NOW()
         WHERE company_id = $1::uuid AND manpower_id = $2::uuid AND status = 'pending'
         RETURNING id`,
        [companyId, manpower.id, reason],
      );
      if (!menuId || !requests.length) continue;
      await manager.query(
        `UPDATE companies.approval_requests
         SET status = 'cancelled', updated_at = NOW()
         WHERE company_id = $1::uuid AND menu_id = $2::uuid
           AND reference_id = ANY($3::uuid[]) AND status = 'pending'`,
        [companyId, menuId, requests.map((row: any) => String(row.id))],
      );
    }
  }

  /* ============================================================
     COMPANY ROLES
  ============================================================ */

  async getCompanyRoles(
    companyId: string,
  ) {
    const companyRows =
      await this.ds.query(
        `
        SELECT
          id
        FROM companies.company
        WHERE id = $1
        LIMIT 1
        `,
        [companyId],
      );

    if (!companyRows.length) {
      throw new Error(
        'Company tidak ditemukan',
      );
    }

    const rows =
      await this.ds.query(
        `
        SELECT
          cr.id,
          cr.company_id,
          cr.jabatan_id,
          cr.name,
          cr.description,
          cr.scope_id,
          cr.is_active,

          rs.code AS scope_code,
          rs.name AS scope_name

        FROM core.company_roles cr

        INNER JOIN core.role_scopes rs
          ON rs.id = cr.scope_id

        WHERE
          cr.company_id = $1
          AND cr.is_active = true
          AND rs.code = 'COMPANY'
          AND rs.is_active = true

        ORDER BY
          cr.name ASC
        `,
        [companyId],
      );

    return rows.map(
      (row: any) => ({
        id:
          String(row.id),

        role_id:
          String(row.id),

        company_id:
          String(row.company_id),

        jabatan_id:
          row.jabatan_id ? String(row.jabatan_id) : null,

        name:
          row.name ?? '',

        description:
          row.description ?? null,

        scope_id:
          row.scope_id
            ? String(row.scope_id)
            : null,

        scope_code:
          row.scope_code ?? 'COMPANY',

        scope_name:
          row.scope_name ?? null,

        is_active:
          Boolean(row.is_active),
      }),
    );
  }

  /* ============================================================
     COMPANY MENU
  ============================================================ */

  async getCompanyMenus(
    companyId: string,
  ) {
    const companyRows =
      await this.ds.query(
        `
        SELECT
          company_type_kode
        FROM companies.company
        WHERE id = $1
        LIMIT 1
        `,
        [companyId],
      );

    if (!companyRows.length) {
      throw new Error(
        'Company tidak ditemukan',
      );
    }

    const companyTypeKode =
      companyRows[0]
        ?.company_type_kode;

    if (!companyTypeKode) {
      return {
        menus: [],
        unit_groups: [],
        placement_type: 'company',
        placement_id: 'COMPANY',
        placement_name: 'Company',
      };
    }

    const companyMenus =
      await this.menuService.getCompanyMenuTree(
        [],
        String(companyTypeKode),
        undefined,
        'company',
        String(companyId),
      );

    const units = await this.ds.query(
      `
      SELECT unit_uuid, unit_name, bidang_usaha_id
      FROM companies.company_units
      WHERE company_id = $1
      ORDER BY unit_name ASC
      `,
      [companyId],
    );

    const unitGroups = await Promise.all(
      units.map(async (unit: any) => ({
        unit_id: String(unit.unit_uuid),
        unit_name: String(unit.unit_name ?? 'Unit Usaha'),
        menus: unit.bidang_usaha_id
          ? withoutEmployeeMenus(await this.menuService.getUnitMenuTree(
              [],
              String(companyTypeKode),
              String(unit.bidang_usaha_id),
            ))
          : [],
      })),
    );

    return {
      menus: withoutEmployeeMenus(companyMenus),
      unit_groups: unitGroups,
      placement_type: 'company',
      placement_id: 'COMPANY',
      placement_name: 'Company & Unit Usaha',
    };
  }

  /* ============================================================
     UNIT MENU
  ============================================================ */

  async getUnitMenus(
    companyId: string,
    unitId: string,
  ) {
    const unitRows =
      await this.ds.query(
        `
        SELECT
          cu.unit_uuid,
          cu.unit_name,
          cu.bidang_usaha_id,
          c.company_type_kode

        FROM companies.company_units cu

        INNER JOIN companies.company c
          ON c.id = cu.company_id

        WHERE
          cu.unit_uuid = $1
          AND cu.company_id = $2

        LIMIT 1
        `,
        [
          unitId,
          companyId,
        ],
      );

    if (!unitRows.length) {
      throw new Error(
        'Unit tidak ditemukan',
      );
    }

    const unit =
      unitRows[0];

    const bidangUsahaId =
      unit.bidang_usaha_id
        ? String(
            unit.bidang_usaha_id,
          )
        : undefined;

    const companyTypeKode =
      unit.company_type_kode
        ? String(
            unit.company_type_kode,
          )
        : undefined;

    if (!bidangUsahaId) {
      return {
        menus: [],
        placement_type: 'unit',
        placement_id:
          String(unit.unit_uuid),
        placement_name:
          unit.unit_name ?? 'Unit',
      };
    }

    const menus =
      await this.menuService.getUnitMenuTree(
        [],
        companyTypeKode,
        bidangUsahaId,
      );

    return {
      menus,
      placement_type: 'unit',
      placement_id:
        String(unit.unit_uuid),
      placement_name:
        unit.unit_name ?? 'Unit',
    };
  }

  /* ============================================================
     BUILD MENU TREE
  ============================================================ */

  private buildMenuTree(
    rows: any[],
    scope:
      | 'company'
      | 'unit',
  ) {
    const map =
      new Map<string, any>();

    for (
      const row of rows
    ) {
      const id =
        String(row.id);

      map.set(
        id,
        {
          id:
            String(row.id),

          parent_id:
            row.parent_id
              ? String(row.parent_id)
              : null,

          label:
            row.label,

          key:
            row.key ?? null,

          route:
            row.route ?? null,

          icon:
            row.icon ?? null,

          module:
            row.module ?? null,

          level:
            row.level ?? 0,

          permission_key:
            row.permission_key ?? null,

          company_type_kode:
            row.company_type_kode ?? null,

          order_number:
            row.order_number ?? 0,

          is_base_menu:
            Boolean(
              row.is_base_menu,
            ),

          is_visible:
            row.is_visible !== false,

          description:
            row.description ?? null,

          desc:
            row.desc ?? null,

          menu_scope:
            scope,

          children: [],
        },
      );
    }

    for (
      const row of rows
    ) {
      if (!row.parent_id) {
        continue;
      }

      const parent =
        map.get(
          String(
            row.parent_id,
          ),
        );

      const child =
        map.get(
          String(row.id),
        );

      if (
        parent &&
        child
      ) {
        parent.children.push(
          child,
        );
      }
    }

    const tree =
      rows
        .filter(
          (row) =>
            !row.parent_id,
        )
        .map(
          (row) =>
            map.get(
              String(row.id),
            ),
        )
        .filter(Boolean);

    const sortTree =
      (nodes: any[]) => {
        nodes.sort(
          (a, b) =>
            (a.order_number ?? 0) -
            (b.order_number ?? 0),
        );

        for (
          const node of nodes
        ) {
          if (
            Array.isArray(
              node.children,
            ) &&
            node.children.length > 0
          ) {
            sortTree(
              node.children,
            );
          }
        }
      };

    sortTree(tree);

    return tree;
  }
}
