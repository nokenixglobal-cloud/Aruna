// ================================================================
// apps/api/src/company/approval-config/approval-config.service.ts
// ================================================================

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { UpdateApprovalConfigDto } from './dto/update-approval-config.dto';


// ================================================================
// TYPES
// ================================================================

type MenuRow = {
  id: string;
  parent_id: string | null;
  label: string;
  key: string | null;
  route: string | null;
  icon: string | null;
  module: string | null;
  level: number | null;
  order_number: number | null;
  company_type_kode: string | null;
  permission_key: string | null;
  is_base_menu: boolean;
  is_active: boolean;
  is_visible: boolean;
  group_name: string | null;
  description: string | null;
};

type SystemApprovalConfig = {
  system_config_id: string;
  menu_id: string;
  support_approval: boolean;
  system_workflow_mode: 'SEQ' | 'PAR' | null;
};

type CompanyApprovalConfig = {
  id: string;
  company_id: string;
  menu_id: string;
  need_approval: boolean;
  workflow_mode: 'SEQ' | 'PAR';
  support_approval: boolean;
  created_at: Date | null;
  updated_at: Date | null;
};


// ================================================================
// SERVICE
// ================================================================

@Injectable()
export class ApprovalConfigService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async getAddonStatus(companyId: string) {
    if (!companyId) {
      throw new BadRequestException('Company ID wajib diisi');
    }
    const rows = await this.dataSource.query(
      `SELECT EXISTS (
         SELECT 1
         FROM companies.company_addon_modules cam
         INNER JOIN master.addon_modules am ON am.id = cam.addon_module_id
         WHERE cam.company_id = $1::uuid
           AND cam.is_active = TRUE
           AND am.is_active = TRUE
           AND LOWER(TRIM(am.module_key)) = 'approvals-center'
       ) AS active`,
      [companyId],
    );
    return { active: rows?.[0]?.active === true };
  }

  // ==============================================================
  // GET COMPANY APPROVAL CONFIGURATION
  // ==============================================================
  //
  // RULE:
  //
  // COMPANY MENU
  // ├── menu_company_types
  // │
  // ├── Standalone Add-on Level 4 dengan approval aktif di system
  // │
  // └── CROSS LEVEL
  //     level = 3
  //     parent_id IS NULL
  //     is_base_menu = false
  //
  // Setelah mendapatkan seed:
  //
  // seed
  //   ↓
  // descendants
  //   ↓
  // parent/navigator tetap dipertahankan
  //
  // Approval feature ditentukan oleh:
  //
  // companies.approval_config
  // company_id IS NULL
  // support_approval = true
  //
  // ==============================================================
  async getByCompany(
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }

    // ============================================================
    // COMPANY
    // ============================================================

    const companyResult =
      await this.dataSource.query(
        `
          SELECT
            c.id,
            c.company_type_kode
          FROM companies.company c
          WHERE c.id = $1::uuid
          LIMIT 1
        `,
        [companyId],
      );

    if (!companyResult?.length) {
      throw new NotFoundException(
        'Company tidak ditemukan',
      );
    }

    const companyTypeKode =
      companyResult[0]?.company_type_kode
        ? String(
            companyResult[0].company_type_kode,
          ).trim()
        : null;

    // ============================================================
    // LOAD ALL ACTIVE MENUS
    // ============================================================

    const menus =
      await this.dataSource.query(
        `
          SELECT
            m.id,
            m.parent_id,
            m.label,
            m.key,
            m.route,
            m.icon,
            m.module,
            m.level,
            m.order_number,
            m.company_type_kode,
            m.permission_key,
            m.is_base_menu,
            m.is_active,
            m.is_visible,
            m.group_name,
            m.description
          FROM core.menus m
          WHERE
            m.is_active = true
            AND m.is_visible = true
          ORDER BY
            m.level ASC,
            m.order_number ASC,
            m.label ASC
        `,
      ) as MenuRow[];

    if (!menus.length) {
      return [];
    }

    // ============================================================
    // COMPANY MENU IDS
    //
  // Seed:
    //
    // 1. Menu yang terdaftar pada company type
    //
    // 2. Cross-level:
    //    level = 3
    //    parent_id IS NULL
    //    is_base_menu = false
    //
  // 3. Standalone Add-on Level 4 roots.
  //    Approval capability is still filtered by global config.
    //
    // IMPORTANT:
    // Cross-level TIDAK bergantung pada
    // menu_company_types.
    // ============================================================

    const companySeedResult =
      await this.dataSource.query(
        `
          SELECT DISTINCT
            m.id AS menu_id
          FROM core.menus m
          LEFT JOIN core.menu_company_types mct
            ON mct.menu_id = m.id
           AND mct.company_type_kode = $1
          WHERE
            m.is_active = true
            AND m.is_visible = true
            AND (
              mct.menu_id IS NOT NULL

              OR (
                m.level = 3
                AND m.parent_id IS NULL
                AND COALESCE(
                  m.is_base_menu,
                  false
                ) = false
              )

              OR (
                m.level = 4
                AND m.parent_id IS NULL
              )
            )
        `,
        [companyTypeKode],
      );

    const companyMenuIds =
      new Set<string>();

    for (
      const row of companySeedResult
    ) {
      if (row?.menu_id == null) {
        continue;
      }

      const menuId =
        String(
          row.menu_id,
        ).trim();

      if (menuId) {
        companyMenuIds.add(
          menuId,
        );
      }
    }

    // ============================================================
    // EXPAND COMPANY DESCENDANTS
    //
    // Jika root/company/shared navigator masuk,
    // semua child ikut menjadi bagian company tree.
    // ============================================================

    let changed = true;

    while (changed) {
      changed = false;

      for (const menu of menus) {
        const menuId =
          String(menu.id);

        if (
          companyMenuIds.has(
            menuId,
          )
        ) {
          continue;
        }

        if (
          menu.parent_id == null
        ) {
          continue;
        }

        const parentId =
          String(
            menu.parent_id,
          );

        if (
          companyMenuIds.has(
            parentId,
          )
        ) {
          companyMenuIds.add(
            menuId,
          );

          changed = true;
        }
      }
    }

    // ============================================================
    // SYSTEM APPROVAL CONFIG
    // ============================================================

    const systemConfigs =
      await this.dataSource.query(
        `
          SELECT
            ac.id AS system_config_id,
            ac.menu_id,
            ac.support_approval,
            ac.workflow_mode AS system_workflow_mode
          FROM companies.approval_config ac
          WHERE
            ac.company_id IS NULL
            AND ac.support_approval = true
        `,
      ) as SystemApprovalConfig[];

    const systemConfigMap =
      new Map<
        string,
        SystemApprovalConfig
      >();

    for (
      const config of systemConfigs
    ) {
      if (
        config?.menu_id == null
      ) {
        continue;
      }

      systemConfigMap.set(
        String(
          config.menu_id,
        ),
        {
          ...config,
          menu_id:
            String(
              config.menu_id,
            ),
        },
      );
    }

    // ============================================================
    // COMPANY APPROVAL CONFIG
    // ============================================================

    const companyConfigs =
      await this.dataSource.query(
        `
          SELECT
            id,
            company_id,
            menu_id,
            need_approval,
            workflow_mode,
            support_approval,
            created_at,
            updated_at
          FROM companies.approval_config
          WHERE
            company_id = $1::uuid
        `,
        [companyId],
      ) as CompanyApprovalConfig[];

    const companyConfigMap =
      new Map<
        string,
        CompanyApprovalConfig
      >();

    for (
      const config of companyConfigs
    ) {
      if (
        config?.menu_id == null
      ) {
        continue;
      }

      companyConfigMap.set(
        String(
          config.menu_id,
        ),
        config,
      );
    }

    // ============================================================
    // COMPANY ROLES
    // ============================================================

    const companyRoles =
      await this.dataSource.query(
        `
          SELECT
            cr.id,
            cr.company_id,
            COALESCE(jabatan.name, owner_jabatan.name, cr.name) AS name,
            COALESCE(jabatan.description, owner_jabatan.description, cr.description) AS description,
            cr.scope_id,
            cr.is_active,
            cr.created_at,
            cr.updated_at
          FROM core.company_roles cr
          LEFT JOIN companies.company_jabatan jabatan
            ON jabatan.id = cr.jabatan_id
            AND jabatan.company_id = cr.company_id
            AND jabatan.is_active = true
          LEFT JOIN companies.company_jabatan owner_jabatan
            ON owner_jabatan.company_id = cr.company_id
            AND LOWER(TRIM(owner_jabatan.name)) = 'general director'
            AND owner_jabatan.is_active = true
          WHERE
            cr.company_id = $1::uuid
            AND cr.is_active = true
            AND (
              jabatan.id IS NOT NULL
              OR (
                UPPER(TRIM(cr.name)) = 'OWNER'
                AND owner_jabatan.id IS NOT NULL
                AND NOT EXISTS (
                  SELECT 1
                  FROM core.company_roles mapped_jabatan_role
                  WHERE mapped_jabatan_role.company_id = cr.company_id
                    AND mapped_jabatan_role.jabatan_id = owner_jabatan.id
                    AND mapped_jabatan_role.is_active = true
                    AND mapped_jabatan_role.id <> cr.id
                )
              )
            )
          ORDER BY
            COALESCE(jabatan.name, owner_jabatan.name, cr.name) ASC
        `,
        [companyId],
      );

    // ============================================================
    // WORKFLOW
    // ============================================================

    const workflowRows =
      await this.dataSource.query(
        `
          SELECT
            aw.id,
            aw.company_id,
            aw.menu_id,
            aw.company_role_id,
            aw.step_order,
            aw.created_at,
            cr.name AS role_name,
            cr.description AS role_description,
            cr.is_active AS role_is_active
          FROM companies.approval_workflows aw
          INNER JOIN core.company_roles cr
            ON cr.id = aw.company_role_id
           AND cr.company_id = aw.company_id
          WHERE
            aw.company_id = $1::uuid
            AND cr.is_active = true
          ORDER BY
            aw.menu_id ASC,
            aw.step_order ASC,
            cr.name ASC
        `,
        [companyId],
      );

    const workflowMap =
      new Map<
        string,
        any[]
      >();

    for (
      const workflow of workflowRows
    ) {
      if (
        workflow?.menu_id == null
      ) {
        continue;
      }

      const menuId =
        String(
          workflow.menu_id,
        );

      if (
        !workflowMap.has(
          menuId,
        )
      ) {
        workflowMap.set(
          menuId,
          [],
        );
      }

      workflowMap
        .get(menuId)!
        .push({
          id:
            workflow.id,

          company_id:
            workflow.company_id,

          menu_id:
            workflow.menu_id,

          company_role_id:
            workflow.company_role_id,

          role: {
            id:
              workflow.company_role_id,

            name:
              workflow.role_name,

            description:
              workflow.role_description ??
              null,

            is_active:
              workflow.role_is_active,
          },

          step_order:
            Number(
              workflow.step_order ??
                1,
            ),

          created_at:
            workflow.created_at ??
            null,
        });
    }

    // ============================================================
    // UNIT MENU
    // ============================================================

    const unitMenuResult =
      await this.dataSource.query(
        `
          SELECT DISTINCT
            cu.unit_uuid,
            cu.unit_name,
            bu.id AS bidang_usaha_id,
            bu.kode AS bidang_usaha_kode,
            bu.nama AS bidang_usaha_nama,
            bu.icon AS bidang_usaha_icon,
            bu.keterangan AS bidang_usaha_keterangan,
            m.id AS menu_id,
            m.order_number AS menu_order_number,
            m.label AS menu_label
          FROM companies.company_units cu
          INNER JOIN master.bidang_usaha bu
            ON bu.id = cu.bidang_usaha_id
          INNER JOIN core.menu_bidang_usaha mbu
            ON mbu.bidang_usaha_id = bu.id
          INNER JOIN core.menus m
            ON m.id = mbu.menu_id
          WHERE
            cu.company_id = $1::uuid
            AND cu.is_active = true
            AND bu.is_active = true
            AND m.is_active = true
            AND m.is_visible = true
          ORDER BY
            cu.unit_name ASC,
            m.order_number ASC,
            m.label ASC
        `,
        [companyId],
      );

    const unitMenuIds =
      new Set<string>();

    for (
      const row of unitMenuResult
    ) {
      if (
        row?.menu_id == null
      ) {
        continue;
      }

      unitMenuIds.add(
        String(
          row.menu_id,
        ),
      );
    }

    // ============================================================
    // COMPANY ROOTS
    // ============================================================

    const companyRootIds =
      new Set<string>();

    for (const menu of menus) {
      const menuId =
        String(menu.id);

      if (
        !companyMenuIds.has(
          menuId,
        )
      ) {
        continue;
      }

      if (
        Number(
          menu.level ?? 0,
        ) === 1
      ) {
        companyRootIds.add(
          menuId,
        );
      }
    }

    // ============================================================
    // SHARED NAVIGATORS
    // ============================================================

    const sharedNavigatorIds =
      new Set<string>();

    for (const menu of menus) {
      const menuId =
        String(menu.id);

      const isSharedNavigator =
        companyMenuIds.has(
          menuId,
        ) &&
        Number(
          menu.level ?? 0,
        ) === 3 &&
        menu.parent_id == null &&
        menu.is_base_menu !== true;

      if (!isSharedNavigator) {
        continue;
      }

      sharedNavigatorIds.add(
        menuId,
      );
    }

    // ============================================================
    // HELPER:
    // IS DESCENDANT OF SHARED NAVIGATOR
    // ============================================================

    const isDescendantOf =
      (
        menuId: string,
        ancestorId: string,
      ): boolean => {
        let current =
          menus.find(
            menu =>
              String(
                menu.id,
              ) === menuId,
          );

        const visited =
          new Set<string>();

        while (current) {
          const currentId =
            String(
              current.id,
            );

          if (
            visited.has(
              currentId,
            )
          ) {
            return false;
          }

          visited.add(
            currentId,
          );

          if (
            currentId ===
            ancestorId
          ) {
            return true;
          }

          if (
            current.parent_id ==
            null
          ) {
            return false;
          }

          const parentId =
            String(
              current.parent_id,
            );

          current =
            menus.find(
              menu =>
                String(
                  menu.id,
                ) === parentId,
            );
        }

        return false;
      };

    // ============================================================
    // APPROVAL MENUS
    //
    // Menu dianggap feature jika:
    //
    // - company menu
    // - atau unit menu
    // - dan mempunyai system approval config
    //
    // Navigator tidak wajib mempunyai approval sendiri.
    // ============================================================

    const approvalFeatureIds =
      new Set<string>();

    for (
      const menu of menus
    ) {
      const menuId =
        String(menu.id);

      const isCompanyMenu =
        companyMenuIds.has(
          menuId,
        );

      const isUnitMenu =
        unitMenuIds.has(
          menuId,
        );

      const supportsApproval =
        systemConfigMap.has(
          menuId,
        );

      if (
        (isCompanyMenu ||
          isUnitMenu) &&
        supportsApproval
      ) {
        approvalFeatureIds.add(
          menuId,
        );
      }
    }

    // ============================================================
    // REQUIRED COMPANY NAVIGATORS
    //
    // Parent Level 1:
    // harus dikirim jika mempunyai approval feature.
    //
    // Shared Level 3:
    // harus dikirim jika mempunyai descendant approval feature.
    // ============================================================

    const requiredNavigatorIds =
      new Set<string>();

    // ------------------------------------------------------------
    // COMPANY LEVEL 1
    // ------------------------------------------------------------

    for (
      const featureId of approvalFeatureIds
    ) {
      if (
        !companyMenuIds.has(
          featureId,
        )
      ) {
        continue;
      }

      const featureMenu =
        menus.find(
          menu =>
            String(
              menu.id,
            ) === featureId,
        );

      if (!featureMenu) {
        continue;
      }

      let current:
        | MenuRow
        | undefined =
        featureMenu;

      const visited =
        new Set<string>();

      while (current) {
        const currentId =
          String(
            current.id,
          );

        if (
          visited.has(
            currentId,
          )
        ) {
          break;
        }

        visited.add(
          currentId,
        );

        if (
          Number(
            current.level ?? 0,
          ) === 1
        ) {
          requiredNavigatorIds.add(
            currentId,
          );

          break;
        }

        if (
          current.parent_id ==
          null
        ) {
          break;
        }

        const parentId =
          String(
            current.parent_id,
          );

        current =
          menus.find(
            menu =>
              String(
                menu.id,
              ) === parentId,
          );
      }
    }

    // ------------------------------------------------------------
    // SHARED LEVEL 3
    // ------------------------------------------------------------

    for (
      const sharedId of sharedNavigatorIds
    ) {
      const hasDescendant =
        [...approvalFeatureIds].some(
          featureId =>
            featureId !==
              sharedId &&
            isDescendantOf(
              featureId,
              sharedId,
            ),
        );

      const sharedHasOwnApproval =
        approvalFeatureIds.has(
          sharedId,
        );

      if (
        hasDescendant ||
        sharedHasOwnApproval
      ) {
        requiredNavigatorIds.add(
          sharedId,
        );
      }
    }

    // ============================================================
    // FINAL ELIGIBLE MENUS
    //
    // 1. Level 1 yang menjadi root approval
    // 2. Shared navigator
    // 3. Actual approval features
    // 4. Parent antara feature dan root
    //
    // Dengan cara ini hierarchy tidak putus.
    // ============================================================

    const eligibleIds =
      new Set<string>();

    // ------------------------------------------------------------
    // APPROVAL FEATURES
    // ------------------------------------------------------------

    approvalFeatureIds.forEach(
      id =>
        eligibleIds.add(id),
    );

    // ------------------------------------------------------------
    // ROOTS / NAVIGATORS
    // ------------------------------------------------------------

    requiredNavigatorIds.forEach(
      id =>
        eligibleIds.add(id),
    );

    // ------------------------------------------------------------
    // ADD ALL PARENTS UNTUK
    // FEATURE COMPANY NORMAL
    // ------------------------------------------------------------

    for (
      const featureId of approvalFeatureIds
    ) {
      if (
        !companyMenuIds.has(
          featureId,
        )
      ) {
        continue;
      }

      const feature =
        menus.find(
          menu =>
            String(
              menu.id,
            ) === featureId,
        );

      if (!feature) {
        continue;
      }

      let current:
        | MenuRow
        | undefined =
        feature;

      const visited =
        new Set<string>();

      while (current) {
        const currentId =
          String(
            current.id,
          );

        if (
          visited.has(
            currentId,
          )
        ) {
          break;
        }

        visited.add(
          currentId,
        );

        eligibleIds.add(
          currentId,
        );

        if (
          current.parent_id ==
          null
        ) {
          break;
        }

        const parentId =
          String(
            current.parent_id,
          );

        current =
          menus.find(
            menu =>
              String(
                menu.id,
              ) === parentId,
          );
      }
    }

    // ============================================================
    // UNIT APPROVAL FEATURES
    // ============================================================

    for (
      const featureId of approvalFeatureIds
    ) {
      if (
        !unitMenuIds.has(
          featureId,
        )
      ) {
        continue;
      }

      const feature =
        menus.find(
          menu =>
            String(
              menu.id,
            ) === featureId,
        );

      if (!feature) {
        continue;
      }

      let current:
        | MenuRow
        | undefined =
        feature;

      const visited =
        new Set<string>();

      while (current) {
        const currentId =
          String(
            current.id,
          );

        if (
          visited.has(
            currentId,
          )
        ) {
          break;
        }

        visited.add(
          currentId,
        );

        eligibleIds.add(
          currentId,
        );

        if (
          current.parent_id ==
          null
        ) {
          break;
        }

        const parentId =
          String(
            current.parent_id,
          );

        current =
          menus.find(
            menu =>
              String(
                menu.id,
              ) === parentId,
          );
      }
    }

    // ============================================================
    // UNIT MENU MAP
    // ============================================================

    const unitMenuMap =
      new Map<
        string,
        any[]
      >();

    for (
      const row of unitMenuResult
    ) {
      const menuId =
        String(
          row.menu_id,
        );

      if (
        !unitMenuMap.has(
          menuId,
        )
      ) {
        unitMenuMap.set(
          menuId,
          [],
        );
      }

      unitMenuMap
        .get(menuId)!
        .push({
          unit_uuid:
            row.unit_uuid,

          unit_name:
            row.unit_name,

          bidang_usaha_id:
            row.bidang_usaha_id,

          bidang_usaha_kode:
            row.bidang_usaha_kode,

          bidang_usaha_nama:
            row.bidang_usaha_nama,

          bidang_usaha_icon:
            row.bidang_usaha_icon ??
            null,

          bidang_usaha_keterangan:
            row.bidang_usaha_keterangan ??
            null,
        });
    }

    // ============================================================
    // FINAL MENU RESULT
    // ============================================================

    const eligibleMenus =
      menus
        .filter(menu =>
          eligibleIds.has(
            String(menu.id),
          ),
        )
        .sort(
          (
            a,
            b,
          ) => {
            const levelA =
              Number(
                a.level ?? 0,
              );

            const levelB =
              Number(
                b.level ?? 0,
              );

            if (
              levelA !==
              levelB
            ) {
              return (
                levelA -
                levelB
              );
            }

            const orderA =
              Number(
                a.order_number ??
                  0,
              );

            const orderB =
              Number(
                b.order_number ??
                  0,
              );

            if (
              orderA !==
              orderB
            ) {
              return (
                orderA -
                orderB
              );
            }

            return String(
              a.label ?? '',
            ).localeCompare(
              String(
                b.label ?? '',
              ),
            );
          },
        );

    // ============================================================
    // DEBUG
    // ============================================================











    // ============================================================
    // RETURN
    // ============================================================

    return eligibleMenus.map(
      menu => {
        const menuId =
          String(
            menu.id,
          );

        const systemConfig =
          systemConfigMap.get(
            menuId,
          );

        const companyConfig =
          companyConfigMap.get(
            menuId,
          );

        const workflowSteps =
          workflowMap.get(
            menuId,
          ) ?? [];

        const unitMenus =
          unitMenuMap.get(
            menuId,
          ) ?? [];

        const isCompanyMenu =
          companyMenuIds.has(
            menuId,
          );

        const isUnitMenu =
          unitMenuIds.has(
            menuId,
          );

        const isSharedNavigator =
          sharedNavigatorIds.has(
            menuId,
          );

        const isApprovalFeature =
          approvalFeatureIds.has(
            menuId,
          );

        return {
          menu: {
            id:
              menu.id,

            parent_id:
              menu.parent_id,

            label:
              menu.label,

            key:
              menu.key,

            route:
              menu.route,

            icon:
              menu.icon,

            module:
              menu.module,

            level:
              menu.level,

            order_number:
              menu.order_number,

            company_type_kode:
              menu.company_type_kode,

            permission_key:
              menu.permission_key,

            is_base_menu:
              menu.is_base_menu,

            is_active:
              menu.is_active,

            is_visible:
              menu.is_visible,

            group_name:
              menu.group_name ??
              'main',

            description:
              menu.description ??
              null,
          },

          menu_scope:
            isCompanyMenu
              ? 'COMPANY'
              : isUnitMenu
                ? 'UNIT'
                : null,

          is_company_menu:
            isCompanyMenu,

          is_unit_menu:
            isUnitMenu,

          // ------------------------------------------------------
          // HELPER FLAGS
          // ------------------------------------------------------

          is_shared_navigator:
            isSharedNavigator,

          is_approval_feature:
            isApprovalFeature,

          // ------------------------------------------------------
          // UNIT
          // ------------------------------------------------------

          units:
            unitMenus,

          // ------------------------------------------------------
          // APPROVAL
          // ------------------------------------------------------

          support_approval:
            systemConfig
              ?.support_approval ===
            true,

          system_config_id:
            systemConfig
              ?.system_config_id ??
            null,

          need_approval:
            companyConfig
              ?.need_approval ??
            false,

          workflow_mode:
            companyConfig
              ?.workflow_mode ??
            systemConfig
              ?.system_workflow_mode ??
            'SEQ',

          configured:
            Boolean(
              companyConfig,
            ),

          config_id:
            companyConfig?.id ??
            null,

          created_at:
            companyConfig?.created_at ??
            null,

          updated_at:
            companyConfig?.updated_at ??
            null,

          // ------------------------------------------------------
          // ROLES
          // ------------------------------------------------------

          company_roles:
            companyRoles.map(
              (
                role: any,
              ) => ({
                id:
                  role.id,

                name:
                  role.name,

                description:
                  role.description ??
                  null,

                scope_id:
                  role.scope_id,

                is_active:
                  role.is_active,
              }),
            ),

          // ------------------------------------------------------
          // WORKFLOW
          // ------------------------------------------------------

          workflow_steps:
            workflowSteps,
        };
      },
    );
  }


  // ==============================================================
  // GET COMPANY ROLES
  // ==============================================================

  async getCompanyRoles(
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }

    const companyResult =
      await this.dataSource.query(
        `
          SELECT id
          FROM companies.company
          WHERE id = $1::uuid
          LIMIT 1
        `,
        [companyId],
      );

    if (!companyResult?.length) {
      throw new NotFoundException(
        'Company tidak ditemukan',
      );
    }

    return this.dataSource.query(
      `
        SELECT
          cr.id,
          cr.company_id,
          COALESCE(jabatan.name, owner_jabatan.name, cr.name) AS name,
          COALESCE(jabatan.description, owner_jabatan.description, cr.description) AS description,
          cr.scope_id,
          cr.is_active,
          cr.jabatan_id,
          cr.created_at,
          cr.updated_at
        FROM core.company_roles cr
        LEFT JOIN companies.company_jabatan jabatan
          ON jabatan.id = cr.jabatan_id
          AND jabatan.company_id = cr.company_id
          AND jabatan.is_active = true
        LEFT JOIN companies.company_jabatan owner_jabatan
          ON owner_jabatan.company_id = cr.company_id
          AND LOWER(TRIM(owner_jabatan.name)) = 'general director'
          AND owner_jabatan.is_active = true
        WHERE
          cr.company_id = $1::uuid
          AND cr.is_active = true
          AND (
            jabatan.id IS NOT NULL
            OR (
              UPPER(TRIM(cr.name)) = 'OWNER'
              AND owner_jabatan.id IS NOT NULL
              AND NOT EXISTS (
                SELECT 1
                FROM core.company_roles mapped_jabatan_role
                WHERE mapped_jabatan_role.company_id = cr.company_id
                  AND mapped_jabatan_role.jabatan_id = owner_jabatan.id
                  AND mapped_jabatan_role.is_active = true
                  AND mapped_jabatan_role.id <> cr.id
              )
            )
          )
        ORDER BY
          COALESCE(jabatan.name, owner_jabatan.name, cr.name) ASC
      `,
      [companyId],
    );
  }


  // ==============================================================
  // GET WORKFLOW BY MENU
  // ==============================================================

  async getWorkflow(
    companyId: string,
    menuId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }

    if (!menuId) {
      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }

    const companyResult =
      await this.dataSource.query(
        `
          SELECT id
          FROM companies.company
          WHERE id = $1::uuid
          LIMIT 1
        `,
        [companyId],
      );

    if (!companyResult?.length) {
      throw new NotFoundException(
        'Company tidak ditemukan',
      );
    }

    const rows =
      await this.dataSource.query(
        `
          SELECT
            aw.id,
            aw.company_id,
            aw.menu_id,
            aw.company_role_id,
            aw.step_order,
            aw.created_at,
            cr.name AS role_name,
            cr.description AS role_description,
            cr.is_active AS role_is_active
          FROM companies.approval_workflows aw
          INNER JOIN core.company_roles cr
            ON cr.id = aw.company_role_id
           AND cr.company_id = aw.company_id
          WHERE
            aw.company_id = $1::uuid
            AND aw.menu_id = $2::uuid
            AND cr.is_active = true
          ORDER BY
            aw.step_order ASC,
            cr.name ASC
        `,
        [
          companyId,
          menuId,
        ],
      );

    return rows.map(
      (row: any) => ({
        id:
          row.id,

        company_id:
          row.company_id,

        menu_id:
          row.menu_id,

        company_role_id:
          row.company_role_id,

        role: {
          id:
            row.company_role_id,

          name:
            row.role_name,

          description:
            row.role_description ??
            null,

          is_active:
            row.role_is_active,
        },

        step_order:
          Number(
            row.step_order ??
              1,
          ),

        created_at:
          row.created_at ??
          null,
      }),
    );
  }


  // ==============================================================
  // UPDATE COMPANY APPROVAL CONFIGURATION
  // ==============================================================

  async update(
    companyId: string,
    dto: UpdateApprovalConfigDto,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        'Company ID wajib diisi',
      );
    }

    const addonStatus = await this.getAddonStatus(companyId);
    if (!addonStatus.active) {
      throw new ForbiddenException('Add-on Approval sedang nonaktif. Konfigurasi tersimpan dan dapat digunakan kembali setelah Add-on diaktifkan.');
    }

    if (!dto?.menu_id) {
      throw new BadRequestException(
        'Menu ID wajib diisi',
      );
    }

    if (
      typeof dto.need_approval !==
      'boolean'
    ) {
      throw new BadRequestException(
        'need_approval wajib berupa boolean',
      );
    }

    // ============================================================
    // COMPANY
    // ============================================================

    const companyResult =
      await this.dataSource.query(
        `
          SELECT
            id,
            company_type_kode
          FROM companies.company
          WHERE id = $1::uuid
          LIMIT 1
        `,
        [companyId],
      );

    if (!companyResult?.length) {
      throw new NotFoundException(
        'Company tidak ditemukan',
      );
    }

    const companyTypeKode =
      companyResult[0]?.company_type_kode
        ? String(
            companyResult[0]
              .company_type_kode,
          ).trim()
        : null;

    // ============================================================
    // SYSTEM CAPABILITY
    // ============================================================

    const systemResult =
      await this.dataSource.query(
        `
          SELECT
            id,
            menu_id,
            support_approval,
            workflow_mode
          FROM companies.approval_config
          WHERE
            company_id IS NULL
            AND menu_id = $1::uuid
            AND support_approval = true
          LIMIT 1
        `,
        [dto.menu_id],
      );

    if (!systemResult?.length) {
      throw new BadRequestException(
        'Menu ini tidak mendukung approval secara global',
      );
    }

    // ============================================================
    // VALIDATE MENU
    //
    // COMPANY:
    //
    // menu_company_types
    //
    // OR
    //
    // cross-level:
    // level 3
    // parent_id null
    // non-base
    //
    // UNIT:
    //
    // menu_bidang_usaha
    // ============================================================

    const companyMenuResult =
      await this.dataSource.query(
        `
          WITH RECURSIVE company_menu_tree AS (
            SELECT
              m.id,
              m.parent_id,
              m.level
            FROM core.menus m
            LEFT JOIN core.menu_company_types mct
              ON mct.menu_id = m.id
             AND mct.company_type_kode = $2
            WHERE
              m.is_active = true
              AND m.is_visible = true
              AND (
                mct.menu_id IS NOT NULL

                OR (
                  m.level = 3
                  AND m.parent_id IS NULL
                  AND COALESCE(
                    m.is_base_menu,
                    false
                  ) = false
                )

                OR (
                  m.level = 4
                  AND m.parent_id IS NULL
                )
              )

            UNION

            SELECT
              child.id,
              child.parent_id,
              child.level
            FROM core.menus child
            INNER JOIN company_menu_tree parent
              ON child.parent_id = parent.id
            WHERE
              child.is_active = true
              AND child.is_visible = true
          )
          SELECT
            id,
            parent_id,
            level
          FROM company_menu_tree
          WHERE id = $1::uuid
          LIMIT 1
        `,
        [
          dto.menu_id,
          companyTypeKode,
        ],
      );

    // ============================================================
    // UNIT MENU
    // ============================================================

    const unitMenuResult =
      await this.dataSource.query(
        `
          SELECT DISTINCT
            m.id
          FROM core.menus m
          INNER JOIN core.menu_bidang_usaha mbu
            ON mbu.menu_id = m.id
          INNER JOIN companies.company_units cu
            ON cu.bidang_usaha_id =
               mbu.bidang_usaha_id
          INNER JOIN master.bidang_usaha bu
            ON bu.id =
               cu.bidang_usaha_id
          WHERE
            m.id = $1::uuid
            AND m.is_active = true
            AND m.is_visible = true
            AND cu.company_id = $2::uuid
            AND cu.is_active = true
            AND bu.is_active = true
          LIMIT 1
        `,
        [
          dto.menu_id,
          companyId,
        ],
      );

    const isCompanyMenu =
      Boolean(
        companyMenuResult?.length,
      );

    const isUnitMenu =
      Boolean(
        unitMenuResult?.length,
      );

    if (
      !isCompanyMenu &&
      !isUnitMenu
    ) {
      throw new BadRequestException(
        'Menu ini tidak tersedia untuk company',
      );
    }

    const menuRouteRows = await this.dataSource.query(
      `SELECT route FROM core.menus WHERE id = $1::uuid LIMIT 1`,
      [dto.menu_id],
    );
    const normalizedMenuRoute = String(menuRouteRows[0]?.route ?? "")
      .toLowerCase()
      .replace(/\/$/, "");
    const usesExpenseAmountApproval = normalizedMenuRoute.endsWith("/keuangan/pengeluaran");

    // ============================================================
    // WORKFLOW MODE
    // ============================================================

    const workflowMode =
      dto.workflow_mode ??
      systemResult[0]?.workflow_mode ??
      'SEQ';

    if (
      workflowMode !== 'SEQ' &&
      workflowMode !== 'PAR'
    ) {
      throw new BadRequestException(
        'Workflow mode harus SEQ atau PAR',
      );
    }

    // ============================================================
    // WORKFLOW STEPS
    // ============================================================

    const workflowSteps =
      dto.workflow_steps ??
      [];

    if (
      dto.need_approval &&
      workflowSteps.length === 0 &&
      !usesExpenseAmountApproval
    ) {
      throw new BadRequestException(
        'Workflow steps wajib diisi jika approval diaktifkan',
      );
    }

    // ============================================================
    // VALIDATE ROLES
    // ============================================================

    if (
      workflowSteps.length > 0
    ) {
      const roleIds =
        workflowSteps.map(
          step =>
            step.role_id,
        );

      const uniqueRoleIds =
        new Set(
          roleIds,
        );

      if (
        uniqueRoleIds.size !==
        roleIds.length
      ) {
        throw new BadRequestException(
          'Role approval tidak boleh duplikat',
        );
      }

      const roleRows =
        await this.dataSource.query(
          `
            SELECT
              id,
              company_id,
              is_active
            FROM core.company_roles
            WHERE
              company_id = $1::uuid
              AND id = ANY($2::uuid[])
              AND is_active = true
          `,
          [
            companyId,
            roleIds,
          ],
        );

      if (
        roleRows.length !==
        uniqueRoleIds.size
      ) {
        throw new BadRequestException(
          'Terdapat role approval yang tidak valid atau bukan milik company',
        );
      }
    }

    // ============================================================
    // VALIDATE STEP ORDER
    // ============================================================

    for (
      const step of workflowSteps
    ) {
      if (
        !Number.isInteger(
          step.step_order,
        ) ||
        step.step_order < 1
      ) {
        throw new BadRequestException(
          'step_order harus berupa integer minimal 1',
        );
      }
    }

    // ============================================================
    // SEQ
    // ============================================================

    if (
      workflowMode === 'SEQ'
    ) {
      const stepOrders =
        workflowSteps.map(
          step =>
            step.step_order,
        );

      const uniqueSteps =
        new Set(
          stepOrders,
        );

      if (
        uniqueSteps.size !==
        stepOrders.length
      ) {
        throw new BadRequestException(
          'Mode SEQ tidak boleh memiliki step_order yang sama',
        );
      }

      const sortedSteps =
        [
          ...stepOrders,
        ].sort(
          (
            a,
            b,
          ) =>
            a - b,
        );

      for (
        let index = 0;
        index <
        sortedSteps.length;
        index++
      ) {
        if (
          sortedSteps[index] !==
          index + 1
        ) {
          throw new BadRequestException(
            'Step SEQ harus berurutan mulai dari 1',
          );
        }
      }
    }

    // ============================================================
    // PAR
    // ============================================================

    if (
      workflowMode === 'PAR'
    ) {
      const grouped =
        new Map<
          number,
          number
        >();

      for (
        const step of workflowSteps
      ) {
        grouped.set(
          step.step_order,
          (
            grouped.get(
              step.step_order,
            ) ?? 0
          ) + 1,
        );
      }

      const sortedSteps =
        [
          ...grouped.keys(),
        ].sort(
          (
            a,
            b,
          ) =>
            a - b,
        );

      for (
        let index = 0;
        index <
        sortedSteps.length;
        index++
      ) {
        if (
          sortedSteps[index] !==
          index + 1
        ) {
          throw new BadRequestException(
            'Step PAR harus berurutan mulai dari 1',
          );
        }
      }
    }

    // ============================================================
    // TRANSACTION
    // ============================================================

    return this.dataSource.transaction(
      async manager => {
        const configResult =
          await manager.query(
            `
              INSERT INTO companies.approval_config (
                company_id,
                menu_id,
                need_approval,
                workflow_mode,
                support_approval
              )
              VALUES (
                $1::uuid,
                $2::uuid,
                $3,
                $4,
                true
              )
              ON CONFLICT (
                company_id,
                menu_id
              )
              DO UPDATE SET
                need_approval =
                  EXCLUDED.need_approval,

                workflow_mode =
                  EXCLUDED.workflow_mode,

                support_approval =
                  true,

                updated_at =
                  now()
              RETURNING *
            `,
            [
              companyId,
              dto.menu_id,
              dto.need_approval,
              workflowMode,
            ],
          );

        await manager.query(
          `
            DELETE FROM companies.approval_workflows
            WHERE
              company_id = $1::uuid
              AND menu_id = $2::uuid
          `,
          [
            companyId,
            dto.menu_id,
          ],
        );

        if (
          dto.need_approval &&
          workflowSteps.length > 0
        ) {
          for (
            const step of workflowSteps
          ) {
            await manager.query(
              `
                INSERT INTO companies.approval_workflows (
                  company_id,
                  menu_id,
                  company_role_id,
                  step_order
                )
                VALUES (
                  $1::uuid,
                  $2::uuid,
                  $3::uuid,
                  $4
                )
              `,
              [
                companyId,
                dto.menu_id,
                step.role_id,
                step.step_order,
              ],
            );
          }
        }

        const savedWorkflow =
          await manager.query(
            `
              SELECT
                aw.id,
                aw.company_id,
                aw.menu_id,
                aw.company_role_id,
                aw.step_order,
                aw.created_at,
                cr.name AS role_name,
                cr.description AS role_description,
                cr.is_active AS role_is_active
              FROM companies.approval_workflows aw
              INNER JOIN core.company_roles cr
                ON cr.id = aw.company_role_id
               AND cr.company_id = aw.company_id
              WHERE
                aw.company_id = $1::uuid
                AND aw.menu_id = $2::uuid
              ORDER BY
                aw.step_order ASC,
                cr.name ASC
            `,
            [
              companyId,
              dto.menu_id,
            ],
          );

        return {
          ...configResult[0],

          workflow_steps:
            savedWorkflow.map(
              (row: any) => ({
                id:
                  row.id,

                company_id:
                  row.company_id,

                menu_id:
                  row.menu_id,

                company_role_id:
                  row.company_role_id,

                role: {
                  id:
                    row.company_role_id,

                  name:
                    row.role_name,

                  description:
                    row.role_description ??
                    null,

                  is_active:
                    row.role_is_active,
                },

                step_order:
                  Number(
                    row.step_order,
                  ),

                created_at:
                  row.created_at ??
                  null,
              }),
            ),
        };
      },
    );
  }
}
