// ============================================================
// apps/api/src/core/approval-engine/approval-engine.service.ts
// ============================================================
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  DataSource,
  EntityManager,
} from "typeorm";

import { ApprovalRequest } from "./entities/approval-request.entity";
import { ApprovalRequestStep } from "./entities/approval-request-step.entity";
import { ApprovalHandlerRegistry } from "./approval-handler.registry";
import { ApprovalBusinessHandler } from "./handlers/approval-business-handler";

import {
  ApprovalConfiguration,
  ApprovalEngineOptions,
  ApprovalRequestContext,
  ApprovalWorkflowDefinition,
  ProcessApprovalInput,
  ProcessApprovalResult,
  StartApprovalResult,
} from "./approval-engine.types";


// ======================================================================
// SERVICE
// ======================================================================

@Injectable()
export class ApprovalEngineService {

  constructor(
    private readonly dataSource: DataSource,
    private readonly handlerRegistry: ApprovalHandlerRegistry,
  ) {}

  private async getMenuRoute(
    manager: EntityManager,
    menuId: string,
  ): Promise<string> {
    const rows = await manager.query(
      `SELECT LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) AS route
       FROM core.menus WHERE id = $1::uuid LIMIT 1`,
      [menuId],
    );
    return String(rows?.[0]?.route ?? '');
  }

  private async hasApprovalAddon(companyId: string): Promise<boolean> {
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
    return rows?.[0]?.active === true;
  }

  private async applyBusinessApproval(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: 'approved' | 'rejected',
    actorUserId?: string | null,
    note?: string | null,
  ) {
    const route = await this.getMenuRoute(manager, request.menu_id);
    const handler = await this.handlerRegistry.resolveForRequest(manager, route, {
      company_id: request.company_id,
      menu_id: request.menu_id,
      reference_id: request.reference_id,
    });
    const result = await handler?.process(manager, request, outcome, {
      actor_user_id: actorUserId,
      note,
    });
    return { handler, result };
  }

  private async completeApproval(
    manager: EntityManager,
    request: ApprovalRequest,
    actorUserId?: string | null,
    note?: string | null,
  ) {
    return this.applyBusinessApproval(manager, request, 'approved', actorUserId, note);
  }

  async processWithoutApproval(
    context: ApprovalRequestContext,
    manager: EntityManager,
  ) {
    const configuration = await this.getConfiguration(context.company_id, context.menu_id);
    if (configuration.support_approval && configuration.need_approval) {
      throw new BadRequestException("Transaksi ini wajib melalui Approval Engine.");
    }

    const route = await this.getMenuRoute(manager, context.menu_id);
    const handler = await this.handlerRegistry.resolveForRequest(manager, route, context);
    if (!handler) {
      throw new BadRequestException(`Handler approval untuk menu ${route || context.menu_id} tidak ditemukan.`);
    }

    const request = manager.create(ApprovalRequest, {
      company_id: context.company_id,
      menu_id: context.menu_id,
      reference_id: context.reference_id,
      requester_id: context.requester_id ?? null,
      status: "approved",
    } as any);
    return handler.process(manager, request, "approved", {
      actor_user_id: null,
      note: null,
    });
  }

  async afterDirectProcessing(
    context: ApprovalRequestContext,
    result: unknown,
  ): Promise<Record<string, unknown>> {
    const manager = this.dataSource.manager;
    const route = await this.getMenuRoute(manager, context.menu_id);
    const handler = await this.handlerRegistry.resolveForRequest(
      manager,
      route,
      context,
    );
    return (await handler?.afterCommit?.(result)) ?? {};
  }

  async cancelRequest(
    companyId: string,
    menuId: string,
    referenceId: string,
    requesterId: string,
    manager: EntityManager,
  ): Promise<boolean> {
    const request = await manager
      .createQueryBuilder(ApprovalRequest, "ar")
      .setLock("pessimistic_write")
      .where("ar.company_id = :companyId", { companyId })
      .andWhere("ar.menu_id = :menuId", { menuId })
      .andWhere("ar.reference_id = :referenceId", { referenceId })
      .andWhere("ar.status = 'pending'")
      .getOne();

    if (!request) return false;
    if (String(request.requester_id ?? "") !== String(requesterId)) {
      throw new ForbiddenException("Hanya pengaju yang dapat membatalkan permintaan ini.");
    }

    request.status = "cancelled";
    await manager.save(ApprovalRequest, request);
    return true;
  }

  private async resolveRequestTitle(
    manager: EntityManager,
    request: Pick<ApprovalRequest, "company_id" | "menu_id" | "reference_id">,
    route: string,
    menuLabel?: string | null,
  ): Promise<string | null> {
    const handler = await this.handlerRegistry.resolveForRequest(
      manager,
      route,
      {
        company_id: request.company_id,
        menu_id: request.menu_id,
        reference_id: request.reference_id,
        menu_label: menuLabel,
      },
    );
    return (await handler?.getRequestTitle?.(manager, {
      company_id: request.company_id,
      menu_id: request.menu_id,
      reference_id: request.reference_id,
      menu_label: menuLabel,
    })) ?? menuLabel ?? null;
  }


  // ====================================================================
  // GET APPROVAL CONFIGURATION
  // ====================================================================

  async getConfiguration(
    companyId: string,
    menuId: string,
    options: { ignoreAddonEntitlement?: boolean } = {},
  ): Promise<ApprovalConfiguration> {

    if (!companyId) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    if (!menuId) {
      throw new BadRequestException(
        "Menu ID wajib diisi.",
      );
    }

    // Approval Add-on is the company-wide entitlement for Approval Engine.
    // Keep saved workflows untouched; without entitlement, new transactions
    // must use the direct processing path.
    if (
      !options.ignoreAddonEntitlement &&
      !(await this.hasApprovalAddon(companyId))
    ) {
      return {
        id: undefined,
        company_id: companyId,
        menu_id: menuId,
        need_approval: false,
        workflow_mode: 'SEQ',
        support_approval: false,
        workflow_steps: [],
      };
    }

    // ================================================================
    // SYSTEM CONFIGURATION
    // ================================================================

    const systemRows =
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

          LIMIT 1
        `,
        [
          menuId,
        ],
      );

    const systemConfig =
      systemRows?.[0];

    // ================================================================
    // APPROVAL TIDAK DIDUKUNG
    // ================================================================

    if (
      !systemConfig ||
      systemConfig.support_approval !== true
    ) {
      return {
        id:
          undefined,

        company_id:
          companyId,

        menu_id:
          menuId,

        need_approval:
          false,

        workflow_mode:
          "SEQ",

        support_approval:
          false,

        workflow_steps:
          [],
      };
    }

    // ================================================================
    // COMPANY CONFIGURATION
    // ================================================================

    const companyRows =
      await this.dataSource.query(
        `
          SELECT
            id,
            company_id,
            menu_id,
            need_approval,
            workflow_mode,
            support_approval

          FROM companies.approval_config

          WHERE
            company_id = $1::uuid
            AND menu_id = $2::uuid

          LIMIT 1
        `,
        [
          companyId,
          menuId,
        ],
      );

    const companyConfig =
      companyRows?.[0];

    // ================================================================
    // WORKFLOW
    // ================================================================

    const workflowRows =
      await this.dataSource.query(
        `
          SELECT
            aw.id,
            aw.company_id,
            aw.menu_id,
            aw.company_role_id,
            aw.step_order,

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

    const workflowSteps:
      ApprovalWorkflowDefinition[] =
      workflowRows.map(
        (row: any) => ({
          id:
            row.id,

          company_id:
            row.company_id,

          menu_id:
            row.menu_id,

          company_role_id:
            row.company_role_id,

          step_order:
            Number(
              row.step_order ?? 1,
            ),

          role: {
            id:
              row.company_role_id,

            name:
              row.role_name ??
              null,

            description:
              row.role_description ??
              null,

            is_active:
              row.role_is_active === true,
          },
        }),
      );

    return {
      id:
        companyConfig?.id,

      company_id:
        companyId,

      menu_id:
        menuId,

      need_approval:
        companyConfig?.need_approval === true,

      workflow_mode:
        companyConfig?.workflow_mode ??
        systemConfig.workflow_mode ??
        "SEQ",

      support_approval:
        systemConfig.support_approval === true,

      workflow_steps:
        workflowSteps,
    };
  }


  // ====================================================================
  // GET APPROVAL REQUESTS
  // ====================================================================

  async getApprovalRequests(
    companyId: string,
    status?: string,
    actorUserId?: string,
    isSystemSuperAdmin = false,
  ) {

    if (!companyId) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    // ================================================================
    // NORMALIZE STATUS
    // ================================================================

    const normalizedStatus =
      status
        ?.trim()
        .toLowerCase();

    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "cancelled",
    ];

    if (
      normalizedStatus &&
      !allowedStatuses.includes(
        normalizedStatus,
      )
    ) {
      throw new BadRequestException(
        "Approval request status tidak valid.",
      );
    }

    // ================================================================
    // PARAMS
    // ================================================================

    const params: any[] = [
      companyId,
    ];

    let statusCondition = "";

    if (normalizedStatus) {

      params.push(
        normalizedStatus,
      );

      statusCondition =
        `AND ar.status = $${params.length}`;
    }

    // ================================================================
    // ACTOR FILTER
    //
    // Hanya request dengan pending step
    // pada step aktif yang dapat dikerjakan actor.
    // ================================================================

    let actorCondition = "";

    if (actorUserId && !isSystemSuperAdmin) {

      params.push(
        actorUserId,
      );

      if (normalizedStatus === "pending") {
        actorCondition = `
          AND EXISTS (
            SELECT 1
            FROM companies.approval_request_steps ars_actor
            INNER JOIN core.company_roles cr_actor
              ON cr_actor.id = ars_actor.company_role_id
              AND cr_actor.company_id = ar.company_id
            INNER JOIN core.user_roles ucr_actor
              ON ucr_actor.company_role_id = cr_actor.id
              OR (
                cr_actor.role_id IS NOT NULL
                AND ucr_actor.role_id = cr_actor.role_id
                AND EXISTS (
                  SELECT 1
                  FROM core.users global_actor
                  WHERE global_actor.id = ucr_actor.user_id
                    AND global_actor.company_id = cr_actor.company_id
                )
              )
              OR EXISTS (
                SELECT 1
                FROM core.user_roles owner_assignment
                INNER JOIN core.roles owner_role
                  ON owner_role.id = owner_assignment.role_id
                INNER JOIN core.role_scopes owner_scope
                  ON owner_scope.id = owner_role.scope_id
                INNER JOIN core.users owner_user
                  ON owner_user.id = owner_assignment.user_id
                INNER JOIN companies.company_jabatan owner_position
                  ON owner_position.id = cr_actor.jabatan_id
                  AND owner_position.company_id = cr_actor.company_id
                WHERE owner_assignment.user_id = ucr_actor.user_id
                  AND UPPER(TRIM(owner_role.name)) = 'OWNER'
                  AND owner_role.is_active = true
                  AND UPPER(TRIM(owner_scope.code)) = 'COMPANY'
                  AND owner_scope.is_active = true
                  AND owner_user.company_id = cr_actor.company_id
                  AND LOWER(TRIM(owner_position.name)) = 'general director'
              )
            WHERE ars_actor.approval_request_id = ar.id
              AND ars_actor.status = 'pending'
              AND ars_actor.step_order = (
                SELECT MIN(ars_current.step_order)
                FROM companies.approval_request_steps ars_current
                WHERE ars_current.approval_request_id = ar.id
                  AND ars_current.status = 'pending'
              )
              AND cr_actor.is_active = true
              AND ucr_actor.user_id = $${params.length}::uuid
          )
        `;
      } else {
        actorCondition = `
          AND (
            ar.requester_id = $${params.length}::uuid
            OR EXISTS (
              SELECT 1
              FROM companies.approval_request_steps ars_actor
              INNER JOIN core.company_roles cr_actor
                ON cr_actor.id = ars_actor.company_role_id
                AND cr_actor.company_id = ar.company_id
              INNER JOIN core.user_roles ucr_actor
                ON ucr_actor.company_role_id = cr_actor.id
                OR (
                  cr_actor.role_id IS NOT NULL
                  AND ucr_actor.role_id = cr_actor.role_id
                  AND EXISTS (
                    SELECT 1
                    FROM core.users global_actor
                    WHERE global_actor.id = ucr_actor.user_id
                      AND global_actor.company_id = cr_actor.company_id
                  )
                )
                OR EXISTS (
                  SELECT 1
                  FROM core.user_roles owner_assignment
                  INNER JOIN core.roles owner_role
                    ON owner_role.id = owner_assignment.role_id
                  INNER JOIN core.role_scopes owner_scope
                    ON owner_scope.id = owner_role.scope_id
                  INNER JOIN core.users owner_user
                    ON owner_user.id = owner_assignment.user_id
                  INNER JOIN companies.company_jabatan owner_position
                    ON owner_position.id = cr_actor.jabatan_id
                    AND owner_position.company_id = cr_actor.company_id
                  WHERE owner_assignment.user_id = ucr_actor.user_id
                    AND UPPER(TRIM(owner_role.name)) = 'OWNER'
                    AND owner_role.is_active = true
                    AND UPPER(TRIM(owner_scope.code)) = 'COMPANY'
                    AND owner_scope.is_active = true
                    AND owner_user.company_id = cr_actor.company_id
                    AND LOWER(TRIM(owner_position.name)) = 'general director'
                )
              WHERE ars_actor.approval_request_id = ar.id
                AND cr_actor.is_active = true
                AND ucr_actor.user_id = $${params.length}::uuid
            )
          )
        `;
      }
    }

    // ================================================================
    // QUERY
    // ================================================================

    const rows =
      await this.dataSource.query(
        `
          SELECT
            ar.id,
            ar.company_id,
            ar.menu_id,
            ar.reference_id,
            ar.status,
            ar.requester_id,
            menu.label AS menu_label,
            menu.route AS menu_route,
            COALESCE(NULLIF(BTRIM(requester_profile.full_name), ''), requester.nama) AS requester_name,
            COALESCE(NULLIF(BTRIM(menu.label), ''), 'Pengajuan approval') AS request_title,
            COALESCE(
              (
                SELECT company_config.workflow_mode
                FROM companies.approval_config company_config
                WHERE company_config.company_id = ar.company_id
                  AND company_config.menu_id = ar.menu_id
                LIMIT 1
              ),
              (
                SELECT system_config.workflow_mode
                FROM companies.approval_config system_config
                WHERE system_config.company_id IS NULL
                  AND system_config.menu_id = ar.menu_id
                LIMIT 1
              ),
              'SEQ'
            ) AS workflow_mode,
            ar.created_at,
            ar.updated_at,

            (
              SELECT
                COUNT(*)::integer

              FROM companies.approval_request_steps ars_count

              WHERE
                ars_count.approval_request_id = ar.id
            ) AS total_steps,

            (
              SELECT
                COUNT(*)::integer

              FROM companies.approval_request_steps ars_pending

              WHERE
                ars_pending.approval_request_id = ar.id

                AND ars_pending.status = 'pending'
            ) AS pending_steps,

            (
              SELECT
                COUNT(*)::integer

              FROM companies.approval_request_steps ars_approved

              WHERE
                ars_approved.approval_request_id = ar.id

                AND ars_approved.status = 'approved'
            ) AS approved_steps,

            (
              SELECT
                COUNT(*)::integer

              FROM companies.approval_request_steps ars_rejected

              WHERE
                ars_rejected.approval_request_id = ar.id

                AND ars_rejected.status = 'rejected'
            ) AS rejected_steps,

            (
              SELECT
                MIN(ars_current.step_order)

              FROM companies.approval_request_steps ars_current

              WHERE
                ars_current.approval_request_id = ar.id

                AND ars_current.status = 'pending'
            ) AS current_step

          FROM companies.approval_requests ar

          LEFT JOIN core.menus menu
            ON menu.id = ar.menu_id

          LEFT JOIN core.users requester
            ON requester.id = ar.requester_id

          LEFT JOIN core.user_profiles requester_profile
            ON requester_profile.user_id = requester.id

          WHERE
            ar.company_id = $1

            ${statusCondition}

            ${actorCondition}

          ORDER BY
            CASE
              WHEN ar.status = 'pending'
                THEN 0

              WHEN ar.status = 'rejected'
                THEN 1

              WHEN ar.status = 'approved'
                THEN 2

              ELSE 3
            END,

            ar.created_at DESC
        `,
        params,
      );

    // ================================================================
    // RESPONSE
    // ================================================================

    return Promise.all(rows.map(
      async (row: any) => ({
        id:
          row.id,

        company_id:
          row.company_id,

        menu_id:
          row.menu_id,

        entity_type:
          (await this.handlerRegistry.resolveForRequest(
            this.dataSource.manager,
            row.menu_route,
            {
              company_id: row.company_id,
              menu_id: row.menu_id,
              reference_id: row.reference_id,
              menu_label: row.menu_label,
            },
          ))?.getEntityType() ?? "approval_request",

        entity_id:
          row.reference_id,

        reference_id:
          row.reference_id,

        requested_by:
          row.requester_id ?? null,

        menu_label:
          row.menu_label ?? null,

        request_title:
          await this.resolveRequestTitle(
            this.dataSource.manager,
            row,
            row.menu_route,
            row.menu_label,
          ),

        requester_name:
          row.requester_name ?? null,

        status:
          String(
            row.status,
          ).toUpperCase(),

        requester_id:
          row.requester_id ??
          null,

        workflow_mode:
          row.workflow_mode,

        metadata:
          null,

        current_step:
          row.current_step !== null &&
          row.current_step !== undefined
            ? Number(
                row.current_step,
              )
            : null,

        total_steps:
          Number(
            row.total_steps ?? 0,
          ),

        pending_steps:
          Number(
            row.pending_steps ?? 0,
          ),

        approved_steps:
          Number(
            row.approved_steps ?? 0,
          ),

        rejected_steps:
          Number(
            row.rejected_steps ?? 0,
          ),

        created_at:
          row.created_at,

        updated_at:
          row.updated_at,
      }),
    ));
  }


  // ====================================================================
  // GET APPROVAL REQUEST DETAIL
  // ====================================================================

  async getApprovalRequestDetail(
    requestId: string,
    companyId: string,
    actorUserId: string,
    isSystemSuperAdmin = false,
  ) {

    if (!requestId) {
      throw new BadRequestException(
        "Approval request ID wajib diisi.",
      );
    }

    if (!companyId) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    // ================================================================
    // REQUEST
    // ================================================================

    const request =
      await this.dataSource
        .getRepository(
          ApprovalRequest,
        )
        .createQueryBuilder(
          "ar",
        )
        .where(
          "ar.id = :requestId",
          {
            requestId,
          },
        )
        .andWhere(
          "ar.company_id = :companyId",
          {
            companyId,
          },
        )
        .getOne();

    if (!request) {
      throw new NotFoundException(
        "Approval request tidak ditemukan.",
      );
    }

    const canViewRows = isSystemSuperAdmin
      ? [{ allowed: 1 }]
      : await this.dataSource.query(
      `
        SELECT 1
        FROM companies.approval_requests ar
        WHERE ar.id = $1::uuid
          AND ar.company_id = $2::uuid
          AND (
            ar.requester_id = $3::uuid
            OR EXISTS (
              SELECT 1
              FROM companies.approval_request_steps ars
              INNER JOIN core.company_roles cr
                ON cr.id = ars.company_role_id
                AND cr.company_id = ar.company_id
              INNER JOIN core.user_roles ucr
                ON ucr.company_role_id = cr.id
                OR (
                  cr.role_id IS NOT NULL
                  AND ucr.role_id = cr.role_id
                  AND EXISTS (
                    SELECT 1
                    FROM core.users global_actor
                    WHERE global_actor.id = ucr.user_id
                      AND global_actor.company_id = cr.company_id
                  )
                )
                OR EXISTS (
                  SELECT 1
                  FROM core.user_roles owner_assignment
                  INNER JOIN core.roles owner_role
                    ON owner_role.id = owner_assignment.role_id
                  INNER JOIN core.role_scopes owner_scope
                    ON owner_scope.id = owner_role.scope_id
                  INNER JOIN core.users owner_user
                    ON owner_user.id = owner_assignment.user_id
                  INNER JOIN companies.company_jabatan owner_position
                    ON owner_position.id = cr.jabatan_id
                    AND owner_position.company_id = cr.company_id
                  WHERE owner_assignment.user_id = ucr.user_id
                    AND UPPER(TRIM(owner_role.name)) = 'OWNER'
                    AND owner_role.is_active = true
                    AND UPPER(TRIM(owner_scope.code)) = 'COMPANY'
                    AND owner_scope.is_active = true
                    AND owner_user.company_id = cr.company_id
                    AND LOWER(TRIM(owner_position.name)) = 'general director'
                )
              WHERE ars.approval_request_id = ar.id
                AND ucr.user_id = $3::uuid
                AND cr.is_active = true
            )
          )
        LIMIT 1
      `,
      [requestId, companyId, actorUserId],
    );

    if (!canViewRows.length) {
      throw new NotFoundException(
        "Approval request tidak ditemukan.",
      );
    }

    // ================================================================
    // STEPS
    // ================================================================

    const steps =
      await this.dataSource.query(
        `
          SELECT
            ars.id,
            ars.approval_request_id,
            ars.company_role_id,
            ars.step_order,
            ars.status,
            ars.approver_id,
            ars.acted_at,
            ars.note,
            ars.created_at,
            ars.updated_at,

            COALESCE(jabatan.name, owner_jabatan.name, cr.name) AS role_name,
            COALESCE(jabatan.description, owner_jabatan.description, cr.description) AS role_description

          FROM companies.approval_request_steps ars

          LEFT JOIN core.company_roles cr
            ON cr.id = ars.company_role_id
            AND cr.company_id = $2::uuid

          LEFT JOIN companies.company_jabatan jabatan
            ON jabatan.id = cr.jabatan_id
            AND jabatan.company_id = cr.company_id
            AND jabatan.is_active = true

          LEFT JOIN companies.company_jabatan owner_jabatan
            ON owner_jabatan.company_id = cr.company_id
            AND LOWER(TRIM(owner_jabatan.name)) = 'general director'
            AND owner_jabatan.is_active = true
            AND UPPER(TRIM(cr.name)) = 'OWNER'

          WHERE
            ars.approval_request_id = $1::uuid

          ORDER BY
            ars.step_order ASC,
            cr.name ASC
        `,
        [
          requestId,
          companyId,
        ],
      );

    // ================================================================
    // CURRENT STEP
    // ================================================================

    const currentStep =
      this.getCurrentStepFromRows(
        steps,
      );

    // ================================================================
    // WORKFLOW MODE
    //
    // Tidak disimpan di approval_requests.
    // Ambil dari konfigurasi menu.
    // ================================================================

    const configuration =
      await this.getConfiguration(
        companyId,
        request.menu_id,
        { ignoreAddonEntitlement: true },
      );

    const displayRows = await this.dataSource.query(
      `SELECT menu.label AS menu_label, menu.route AS menu_route,
              COALESCE(NULLIF(BTRIM(requester_profile.full_name), ''), requester.nama) AS requester_name
       FROM core.menus menu
       LEFT JOIN core.users requester ON requester.id = $2::uuid
       LEFT JOIN core.user_profiles requester_profile ON requester_profile.user_id = requester.id
       WHERE menu.id = $1::uuid
       LIMIT 1`,
      [request.menu_id, request.requester_id ?? null],
    );
    const display = displayRows?.[0] ?? {};
    const requestTitle = await this.resolveRequestTitle(
      this.dataSource.manager,
      request,
      display.menu_route,
      display.menu_label,
    );
    const requestHandler = await this.handlerRegistry.resolveForRequest(
      this.dataSource.manager,
      display.menu_route,
      {
        company_id: request.company_id,
        menu_id: request.menu_id,
        reference_id: request.reference_id,
        menu_label: display.menu_label,
      },
    );
    const businessData = await requestHandler?.getRequestDetails?.(this.dataSource.manager, {
      company_id: request.company_id,
      menu_id: request.menu_id,
      reference_id: request.reference_id,
      menu_label: display.menu_label,
    }) ?? null;

    // ================================================================
    // RESPONSE
    // ================================================================

    return {
      id:
        request.id,

      company_id:
        request.company_id,

      menu_id:
        request.menu_id,

      menu_label:
        display.menu_label ?? null,

      menu_route:
        display.menu_route ?? null,

      entity_type:
        requestHandler?.getEntityType() ?? "approval_request",

      entity_id:
        request.reference_id,

      reference_id:
        request.reference_id,

      status:
        String(
          request.status,
        ).toUpperCase(),

      requester_id:
        request.requester_id ??
        null,

      requested_by:
        request.requester_id ?? null,

      requester_name:
        display.requester_name ?? null,

      request_title:
        requestTitle,

      business_data:
        businessData,

      metadata:
        null,

      workflow_mode:
        configuration.workflow_mode,

      current_step:
        currentStep,

      created_at:
        request.created_at,

      updated_at:
        request.updated_at,

      steps:
        steps.map(
          (step: any) => ({
            id:
              step.id,

            request_id:
              step.approval_request_id,

            company_id:
              request.company_id,

            approval_request_id:
              step.approval_request_id,

            company_role_id:
              step.company_role_id,

            role_name:
              step.role_name ??
              null,

            role_description:
              step.role_description ??
              null,

            step_order:
              Number(
                step.step_order,
              ),

            status:
              String(
                step.status,
              ).toUpperCase(),

            approver_id:
              step.approver_id ??
              null,

            acted_by:
              step.approver_id ?? null,

            acted_at:
              step.acted_at ??
              null,

            note:
              step.note ??
              null,

            created_at:
              step.created_at,

            updated_at:
              step.updated_at,
          }),
        ),
    };
  }


  // ====================================================================
  // CHECK APPROVAL
  // ====================================================================

  async requiresApproval(
    context: ApprovalRequestContext,
  ): Promise<boolean> {

    if (!context.company_id) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    if (!context.menu_id) {
      throw new BadRequestException(
        "Menu ID wajib diisi.",
      );
    }

    if (!context.reference_id) {
      throw new BadRequestException(
        "Reference ID wajib diisi.",
      );
    }

    const configuration =
      await this.getConfiguration(
        context.company_id,
        context.menu_id,
      );

    if (
      !configuration.support_approval
    ) {
      return false;
    }

    if (
      !configuration.need_approval
    ) {
      return false;
    }

    if (
      configuration.workflow_steps.length === 0
    ) {
      return false;
    }

    return true;
  }


  // ====================================================================
  // START APPROVAL
  // ====================================================================

  async startApproval(
    context: ApprovalRequestContext,
    options?: ApprovalEngineOptions,
    transactionManager?: EntityManager,
  ): Promise<StartApprovalResult> {

    // ================================================================
    // VALIDATION
    // ================================================================

    if (!context.company_id) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    if (!context.menu_id) {
      throw new BadRequestException(
        "Menu ID wajib diisi.",
      );
    }

    if (!context.reference_id) {
      throw new BadRequestException(
        "Reference ID wajib diisi.",
      );
    }

    // ================================================================
    // CONFIGURATION
    // ================================================================

    const configuration =
      await this.getConfiguration(
        context.company_id,
        context.menu_id,
      );

    const workflowSteps =
      options?.workflow_steps ?? configuration.workflow_steps;

    if (
      configuration.support_approval &&
      configuration.need_approval &&
      options?.workflow_steps
    ) {
      const invalidScope = workflowSteps.some(
        (step) =>
          step.company_id !== context.company_id ||
          step.menu_id !== context.menu_id ||
          !step.company_role_id,
      );
      if (invalidScope) {
        throw new BadRequestException("Workflow approval dinamis tidak sesuai dengan company atau menu transaksi.");
      }

      const roleIds = Array.from(new Set(workflowSteps.map((step) => step.company_role_id)));
      const activeRoles = roleIds.length
        ? await (transactionManager ?? this.dataSource).query(
            `SELECT id FROM core.company_roles
             WHERE company_id = $1::uuid AND id = ANY($2::uuid[]) AND is_active = TRUE`,
            [context.company_id, roleIds],
          )
        : [];
      if (activeRoles.length !== roleIds.length) {
        throw new BadRequestException("Workflow approval dinamis berisi jabatan yang tidak aktif atau bukan milik company.");
      }
    }

    // ================================================================
    // NOT REQUIRED
    // ================================================================

    if (
      !configuration.support_approval ||
      !configuration.need_approval
    ) {
      return {
        required:
          false,

        status:
          "NOT_REQUIRED",

        current_step:
          null,

        message:
          "Transaksi tidak membutuhkan approval.",
      };
    }

    // ================================================================
    // WORKFLOW VALIDATION
    // ================================================================

    if (
      workflowSteps.length === 0
    ) {
      throw new BadRequestException(
        "Approval aktif tetapi workflow belum dikonfigurasi.",
      );
    }

    // ================================================================
    // DRY RUN
    // ================================================================

    if (
      options?.dry_run
    ) {
      return {
        required:
          true,

        status:
          "PENDING",

        current_step:
          this.getCurrentStep(
            workflowSteps,
          ),

        message:
          "Approval diperlukan.",
      };
    }

    // ================================================================
    // EXECUTOR
    // ================================================================

    const execute =
      async (
        manager: EntityManager,
      ): Promise<StartApprovalResult> => {

        // ============================================================
        // EXISTING PENDING REQUEST
        // ============================================================

        const existingRequest =
          await manager
            .createQueryBuilder(
              ApprovalRequest,
              "ar",
            )
            .where(
              "ar.company_id = :companyId",
              {
                companyId:
                  context.company_id,
              },
            )
            .andWhere(
              "ar.menu_id = :menuId",
              {
                menuId:
                  context.menu_id,
              },
            )
            .andWhere(
              "ar.reference_id = :referenceId",
              {
                referenceId:
                  context.reference_id,
              },
            )
            .andWhere(
              "ar.status = :status",
              {
                status:
                  "pending",
              },
            )
            .getOne();

        if (existingRequest) {

          return {
            required:
              true,

            status:
              "PENDING",

            request_id:
              existingRequest.id,

            current_step:
              await this.getRequestCurrentStep(
                manager,
                existingRequest.id,
              ),

            message:
              "Approval request untuk transaksi ini sudah tersedia.",
          };
        }

        // ============================================================
        // CURRENT STEP
        // ============================================================

        const currentStep =
          this.getCurrentStep(
            workflowSteps,
          );

        if (
          currentStep === null
        ) {
          throw new BadRequestException(
            "Workflow approval tidak memiliki step yang valid.",
          );
        }

        // ============================================================
        // CREATE REQUEST
        // ============================================================

        const request =
          manager.create(
            ApprovalRequest,
            {
              company_id:
                context.company_id,

              menu_id:
                context.menu_id,

              reference_id:
                context.reference_id,

              requester_id:
                context.requester_id ??
                null,

              status:
                "pending",
            } as any,
          );

        const savedRequest =
          await manager.save(
            ApprovalRequest,
            request,
          );

        // ============================================================
        // CREATE STEPS
        // ============================================================

        const stepEntities =
          workflowSteps.map(
            (
              workflow,
            ) =>
              manager.create(
                ApprovalRequestStep,
                {
                  approval_request_id:
                    savedRequest.id,

                  company_role_id:
                    workflow.company_role_id,

                  step_order:
                    workflow.step_order,

                  status:
                    "pending",
                } as any,
              ),
          );

        if (
          stepEntities.length > 0
        ) {
          await manager.save(
            ApprovalRequestStep,
            stepEntities,
          );
        }

        // ============================================================
        // RESULT
        // ============================================================

        return {
          required:
            true,

          status:
            "PENDING",

          request_id:
            savedRequest.id,

          current_step:
            currentStep,

          message:
            "Approval request berhasil dibuat.",
        };
      };

    // ================================================================
    // EXISTING TRANSACTION
    // ================================================================

    if (
      transactionManager
    ) {
      return execute(
        transactionManager,
      );
    }

    // ================================================================
    // NEW TRANSACTION
    // ================================================================

    return this.dataSource.transaction(
      execute,
    );
  }


  // ====================================================================
  // PROCESS APPROVAL
  // ====================================================================

  async processApproval(
    input: ProcessApprovalInput,
  ): Promise<ProcessApprovalResult> {

    // ================================================================
    // VALIDATION
    // ================================================================

    if (!input.company_id) {
      throw new BadRequestException(
        "Company ID wajib diisi.",
      );
    }

    if (!input.request_id) {
      throw new BadRequestException(
        "Approval request ID wajib diisi.",
      );
    }

    if (!input.actor_user_id) {
      throw new BadRequestException(
        "User approver wajib diisi.",
      );
    }

    if (
      input.action !== "APPROVE" &&
      input.action !== "REJECT"
    ) {
      throw new BadRequestException(
        "Approval action tidak valid.",
      );
    }

    // ================================================================
    // TRANSACTION
    // ================================================================

    let completedHandler: ApprovalBusinessHandler | undefined;
    const result = await this.dataSource.transaction<ProcessApprovalResult>(
      async (manager) => {

        // ============================================================
        // LOCK REQUEST
        // ============================================================

        const request =
          await manager
            .createQueryBuilder(
              ApprovalRequest,
              "ar",
            )
            .setLock(
              "pessimistic_write",
            )
            .where(
              "ar.id = :requestId",
              {
                requestId:
                  input.request_id,
              },
            )
            .andWhere(
              "ar.company_id = :companyId",
              {
                companyId:
                  input.company_id,
              },
            )
            .getOne();

        if (!request) {
          throw new NotFoundException(
            "Approval request tidak ditemukan.",
          );
        }

        // ============================================================
        // STATUS
        // ============================================================

        const requestStatus =
          String(
            request.status,
          ).toLowerCase();

        if (
          requestStatus !==
          "pending"
        ) {
          throw new BadRequestException(
            `Approval request sudah berstatus ${String(
              request.status,
            ).toUpperCase()}.`,
          );
        }

        // ============================================================
        // LOAD STEPS
        // ============================================================

        const steps =
          await manager.find(
            ApprovalRequestStep,
            {
              where: {
                approval_request_id:
                  request.id,
              } as any,

              order: {
                step_order:
                  "ASC",
              } as any,
            },
          );

        if (
          !steps.length
        ) {
          throw new BadRequestException(
            "Approval request tidak memiliki workflow step.",
          );
        }

        // ============================================================
        // CURRENT STEP
        // ============================================================

        const currentStep =
          this.getCurrentStepFromRequest(
            steps,
          );

        if (
          currentStep === null
        ) {
          throw new BadRequestException(
            "Approval request tidak memiliki step aktif.",
          );
        }

        // ============================================================
        // ACTOR ROLES
        // ============================================================

        const actorRoleRows =
          await manager.query(
            `
              SELECT
                cr.id

              FROM core.company_roles cr

              INNER JOIN core.user_roles ucr
                ON ucr.company_role_id = cr.id
                OR (
                  cr.role_id IS NOT NULL
                  AND ucr.role_id = cr.role_id
                  AND EXISTS (
                    SELECT 1
                    FROM core.users global_actor
                    WHERE global_actor.id = ucr.user_id
                      AND global_actor.company_id = cr.company_id
                  )
                )
                OR EXISTS (
                  SELECT 1
                  FROM core.user_roles owner_assignment
                  INNER JOIN core.roles owner_role
                    ON owner_role.id = owner_assignment.role_id
                  INNER JOIN core.role_scopes owner_scope
                    ON owner_scope.id = owner_role.scope_id
                  INNER JOIN core.users owner_user
                    ON owner_user.id = owner_assignment.user_id
                  INNER JOIN companies.company_jabatan owner_position
                    ON owner_position.id = cr.jabatan_id
                    AND owner_position.company_id = cr.company_id
                  WHERE owner_assignment.user_id = ucr.user_id
                    AND UPPER(TRIM(owner_role.name)) = 'OWNER'
                    AND owner_role.is_active = true
                    AND UPPER(TRIM(owner_scope.code)) = 'COMPANY'
                    AND owner_scope.is_active = true
                    AND owner_user.company_id = cr.company_id
                    AND LOWER(TRIM(owner_position.name)) = 'general director'
                )

              WHERE
                cr.company_id = $1::uuid

                AND cr.is_active = true

                AND ucr.user_id = $2::uuid
            `,
            [
              input.company_id,
              input.actor_user_id,
            ],
          );

        const actorRoleIds =
          new Set<string>(
            actorRoleRows.map(
              (row: any) =>
                String(
                  row.id,
                ),
            ),
          );

        // ============================================================
        // ACTOR STEP
        // ============================================================

      const actorStep =
          steps.find(
            (
              step: ApprovalRequestStep,
            ) =>
              Number(
                step.step_order,
              ) ===
                currentStep &&

              (input.is_system_super_admin === true ||
                actorRoleIds.has(String(step.company_role_id))) &&

              String(
                step.status,
              ).toLowerCase() ===
                "pending",
          );

        if (!actorStep) {
          throw new BadRequestException(
            "User tidak memiliki hak untuk melakukan approval pada step aktif.",
          );
        }

        const menuRoute = await this.getMenuRoute(manager, request.menu_id);
        const businessHandler = await this.handlerRegistry.resolveForRequest(manager, menuRoute, {
          company_id: request.company_id,
          menu_id: request.menu_id,
          reference_id: request.reference_id,
        });
        await businessHandler?.validateActor?.(manager, request, input.actor_user_id);

        // ============================================================
        // REJECT
        // ============================================================

        if (
          input.action === "REJECT"
        ) {

          actorStep.status =
            "rejected";

          actorStep.approver_id =
            input.actor_user_id;

          actorStep.acted_at =
            new Date();

          actorStep.note =
            input.note ??
            null;

          await manager.save(
            ApprovalRequestStep,
            actorStep,
          );

          await this.applyBusinessApproval(
            manager,
            request,
            'rejected',
            input.actor_user_id,
            input.note,
          );

          request.status =
            "rejected";

          await manager.save(
            ApprovalRequest,
            request,
          );

          return {
            request_id:
              request.id,

            status:
              "REJECTED",

            current_step:
              null,

            completed:
              true,

            message:
              "Approval ditolak.",
          };
        }

        // ============================================================
        // APPROVE
        // ============================================================

        actorStep.status =
          "approved";

        actorStep.approver_id =
          input.actor_user_id;

        actorStep.acted_at =
          new Date();

        actorStep.note =
          input.note ??
          null;

        await manager.save(
          ApprovalRequestStep,
          actorStep,
        );

        // ============================================================
        // CURRENT STEP ROWS
        // ============================================================

        const activeStepRows =
          steps.filter(
            (
              step: ApprovalRequestStep,
            ) =>
              Number(
                step.step_order,
              ) ===
              currentStep,
          );

        const allCurrentStepApproved =
          activeStepRows.every(
            (
              step: ApprovalRequestStep,
            ) =>
              String(
                step.status,
              ).toLowerCase() ===
              "approved",
          );

        // ============================================================
        // WORKFLOW MODE
        //
        // Tidak disimpan di approval_requests.
        // Ambil dari configuration.
        // ============================================================

        const configuration =
          await this.getConfiguration(
            input.company_id,
            request.menu_id,
            { ignoreAddonEntitlement: true },
          );

        const workflowMode =
          configuration.workflow_mode;

        // ============================================================
        // PARALLEL
        // ============================================================

        if (
          workflowMode ===
            "PAR" &&
          !allCurrentStepApproved
        ) {

          return {
            request_id:
              request.id,

            status:
              "PENDING",

            current_step:
              currentStep,

            completed:
              false,

            message:
              "Approval diterima. Menunggu approver lain pada step yang sama.",
          };
        }

        // ============================================================
        // CURRENT STEP BELUM SELESAI
        // ============================================================

        if (
          !allCurrentStepApproved
        ) {

          return {
            request_id:
              request.id,

            status:
              "PENDING",

            current_step:
              currentStep,

            completed:
              false,

            message:
              "Approval diterima.",
          };
        }

        // ============================================================
        // NEXT STEP
        // ============================================================

        const nextStep =
          this.getNextStep(
            steps,
            currentStep,
          );

        // ============================================================
        // ALL APPROVED
        // ============================================================

        if (
          nextStep === null
        ) {

          request.status =
            "approved";

          const business = await this.completeApproval(
            manager,
            request,
            input.actor_user_id,
            input.note,
          );
          completedHandler = business.handler;

          await manager.save(
            ApprovalRequest,
            request,
          );

          return {
            request_id:
              request.id,

            status:
              "APPROVED",

            current_step:
              null,

            completed:
              true,

            message:
              "Seluruh approval berhasil diselesaikan.",
            ...(business.result && typeof business.result === "object"
              ? { result: business.result as Record<string, any> }
              : {}),
          };
        }

        // ============================================================
        // NEXT STEP
        // ============================================================

        return {
          request_id:
            request.id,

          status:
            "PENDING",

          current_step:
            nextStep,

          completed:
            false,

          message:
            "Approval step selesai. Dilanjutkan ke step berikutnya.",
        };
      },
    );

    const postCommitFields = result.status === "APPROVED"
      ? await completedHandler?.afterCommit?.(result.result)
      : undefined;

    return {
      ...result,
      ...(postCommitFields ?? {}),
    };
  }


  // ====================================================================
  // GET CURRENT STEP FROM CONFIGURATION
  // ====================================================================

  private getCurrentStep(
    steps: ApprovalWorkflowDefinition[],
  ): number | null {

    if (
      !steps.length
    ) {
      return null;
    }

    const stepOrders =
      steps
        .map(
          (step) =>
            Number(
              step.step_order,
            ),
        )
        .filter(
          (step) =>
            Number.isFinite(
              step,
            ),
        );

    if (
      !stepOrders.length
    ) {
      return null;
    }

    return Math.min(
      ...stepOrders,
    );
  }


  // ====================================================================
  // GET CURRENT STEP FROM REQUEST
  // ====================================================================

  private getCurrentStepFromRequest(
    steps: ApprovalRequestStep[],
  ): number | null {

    const pendingSteps =
      steps
        .filter(
          (
            step: ApprovalRequestStep,
          ) =>
            String(
              step.status,
            ).toLowerCase() ===
            "pending",
        )
        .map(
          (
            step: ApprovalRequestStep,
          ) =>
            Number(
              step.step_order,
            ),
        )
        .filter(
          (step) =>
            Number.isFinite(
              step,
            ),
        );

    if (
      !pendingSteps.length
    ) {
      return null;
    }

    return Math.min(
      ...pendingSteps,
    );
  }


  // ====================================================================
  // GET CURRENT STEP FROM RAW ROWS
  // ====================================================================

  private getCurrentStepFromRows(
    steps: any[],
  ): number | null {

    const pendingSteps =
      steps
        .filter(
          (step: any) =>
            String(
              step.status,
            ).toLowerCase() ===
            "pending",
        )
        .map(
          (step: any) =>
            Number(
              step.step_order,
            ),
        )
        .filter(
          (step: number) =>
            Number.isFinite(
              step,
            ),
        );

    if (
      !pendingSteps.length
    ) {
      return null;
    }

    return Math.min(
      ...pendingSteps,
    );
  }


  // ====================================================================
  // GET NEXT STEP
  // ====================================================================

  private getNextStep(
    steps: ApprovalRequestStep[],
    currentStep: number,
  ): number | null {

    const nextSteps =
      steps
        .filter(
          (
            step: ApprovalRequestStep,
          ) =>
            Number(
              step.step_order,
            ) >
              currentStep &&

            String(
              step.status,
            ).toLowerCase() ===
              "pending",
        )
        .map(
          (
            step: ApprovalRequestStep,
          ) =>
            Number(
              step.step_order,
            ),
        )
        .filter(
          (step) =>
            Number.isFinite(
              step,
            ),
        );

    if (
      !nextSteps.length
    ) {
      return null;
    }

    return Math.min(
      ...nextSteps,
    );
  }


  // ====================================================================
  // GET CURRENT REQUEST STEP
  // ====================================================================

  private async getRequestCurrentStep(
    manager: EntityManager,
    requestId: string,
  ): Promise<number | null> {

    const rows =
      await manager.query(
        `
          SELECT
            MIN(step_order) AS current_step

          FROM companies.approval_request_steps

          WHERE
            approval_request_id = $1::uuid

            AND status = 'pending'
        `,
        [
          requestId,
        ],
      );

    if (
      !rows?.[0]?.current_step
    ) {
      return null;
    }

    return Number(
      rows[0].current_step,
    );
  }
}

