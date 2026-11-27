//====================================================================
// apps/api/src/company/accounting/budgets/services/budgets.service.ts
//====================================================================

import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  Repository,
  In,
} from "typeorm";

import { Budget } from "../entities/budget.entity";
import { BudgetItem } from "../entities/budget-item.entity";
import { CreateBudgetDto } from "../dto/create-budget.dto";

import { BudgetAllocation } from "../../budget-allocations/entities/budget-allocation.entity";

import { AccountingPeriod } from "../../../../settings/periode/entities/accounting-period.entity";

import { ApprovalEngineService } from "../../../../core/approval-engine/approval-engine.service";


// ======================================================================
// SERVICE
// ======================================================================

@Injectable()
export class BudgetsService {

  constructor(

    @InjectRepository(Budget)
    private readonly budgetRepo:
      Repository<Budget>,

    @InjectRepository(BudgetItem)
    private readonly itemRepo:
      Repository<BudgetItem>,

    @InjectRepository(BudgetAllocation)
    private readonly allocationRepo:
      Repository<BudgetAllocation>,

    @InjectRepository(AccountingPeriod)
    private readonly periodRepo:
      Repository<AccountingPeriod>,

    private readonly approvalEngine:
      ApprovalEngineService,
  ) {}

  private allocationIdentity(allocation: {
    company_unit_uuid?: string | null;
    name?: string | null;
  }) {
    const unitId = allocation.company_unit_uuid?.trim();
    if (unitId) return `unit:${unitId}`;
    return `named:${String(allocation.name ?? "").trim().toLocaleLowerCase("id-ID")}`;
  }

  private async readAllocationSnapshot(manager: any, budgetId: string) {
    const allocations = await manager.find(BudgetAllocation, {
      where: { budget_id: budgetId },
      order: { created_at: "ASC" },
    });
    const items = await manager.find(BudgetItem, {
      where: { budgetId },
      order: { id: "ASC" },
    });

    return allocations.map((allocation: BudgetAllocation) => ({
      name: allocation.name,
      company_unit_uuid: allocation.company_unit_uuid ?? null,
      items: items
        .filter((item: BudgetItem) => item.allocationId === allocation.id)
        .map((item: BudgetItem) => ({
          expense_category_id: item.expenseCategoryId,
          expense_type_id: item.expenseTypeId ?? undefined,
          budget_amount: Number(item.budget_amount ?? 0),
          description: item.note ?? undefined,
        })),
    }));
  }

  private async saveAllocationSnapshot(
    manager: any,
    budget: Budget,
    allocations: Array<{ name: string; company_unit_uuid?: string | null; items: any[] }>,
  ) {
    await manager.delete(BudgetItem, { budgetId: budget.id });
    await manager.delete(BudgetAllocation, { budget_id: budget.id });

    let total = 0;
    for (const allocationDto of allocations) {
      if (!allocationDto.items?.length) continue;
      const allocation = await manager.save(BudgetAllocation, manager.create(BudgetAllocation, {
        budget_id: budget.id,
        name: allocationDto.name,
        company_unit_uuid: allocationDto.company_unit_uuid ?? null,
      }));

      const items = allocationDto.items.map((item: any) => {
        const amount = Number(item.budget_amount ?? 0);
        if (!Number.isFinite(amount) || amount < 0) {
          throw new ConflictException("Nominal anggaran tidak valid.");
        }
        total += amount;
        return manager.create(BudgetItem, {
          budgetId: budget.id,
          allocationId: allocation.id,
          expenseCategoryId: item.expense_category_id,
          expenseTypeId: item.expense_type_id ?? null,
          budget_amount: amount,
          note: item.description ?? item.note ?? undefined,
        });
      });
      await manager.save(BudgetItem, items);
    }

    if (total <= 0) {
      throw new ConflictException("Total anggaran harus lebih besar dari 0.");
    }
    budget.total_budget = total;
    return manager.save(Budget, budget);
  }

  private async prepareRevisionDraft(
    manager: any,
    activeBudget: Budget,
    additionalAllocations: CreateBudgetDto["allocations"],
    ctx: any,
    reuseDraft?: Budget | null,
  ) {
    const rootId = activeBudget.parentBudgetId ?? activeBudget.id;
    const currentAllocations = await this.readAllocationSnapshot(manager, activeBudget.id);
    const baseAllocations = reuseDraft?.isRevision
      ? await this.readAllocationSnapshot(manager, reuseDraft.id)
      : currentAllocations;
    const existingKeys = new Set(baseAllocations.map((allocation: any) => this.allocationIdentity(allocation)));
    const requestedKeys = new Set<string>();

    for (const allocation of additionalAllocations) {
      const key = this.allocationIdentity(allocation);
      if (requestedKeys.has(key) || existingKeys.has(key)) {
        throw new ConflictException(`Alokasi ${allocation.name} sudah ada pada periode ini.`);
      }
      requestedKeys.add(key);
      if (!allocation.items?.length) {
        throw new ConflictException(`Alokasi ${allocation.name} harus memiliki minimal satu jenis pengeluaran.`);
      }
    }

    const previousVersions = await manager
      .createQueryBuilder(Budget, "b")
      .where("b.companyId = :companyId", { companyId: ctx.company_id })
      .andWhere("(b.id = :rootId OR b.parentBudgetId = :rootId)", { rootId })
      .orderBy("b.revisionNo", "DESC")
      .addOrderBy("b.createdAt", "DESC")
      .getMany();
    const revisionNo = reuseDraft?.isRevision
      ? Number(reuseDraft.revisionNo)
      : Number(previousVersions[0]?.revisionNo ?? 0) + 1;

    const revisionBudget = reuseDraft ?? manager.create(Budget, {
      companyId: ctx.company_id,
      accountingPeriodId: activeBudget.accountingPeriodId,
      period_year: activeBudget.period_year,
      period_month: activeBudget.period_month,
      name: `${String(activeBudget.name ?? "Anggaran").replace(/\s*\(Revisi.*\)$/, "")} (Revisi ${revisionNo})`,
      status: "draft",
      total_budget: 0,
      parentBudgetId: rootId,
      revisionNo,
      isRevision: true,
    });

    if (!reuseDraft) await manager.save(Budget, revisionBudget);
    revisionBudget.parentBudgetId = rootId;
    revisionBudget.revisionNo = revisionNo;
    revisionBudget.isRevision = true;
    revisionBudget.status = "draft";
    revisionBudget.name = `${String(activeBudget.name ?? "Anggaran").replace(/\s*\(Revisi.*\)$/, "")} (Revisi ${revisionNo})`;

    return this.saveAllocationSnapshot(manager, revisionBudget, [
      ...baseAllocations,
      ...additionalAllocations,
    ]);
  }


  // ====================================================================
  // FIND ALL
  // ====================================================================

  async findAll(
    companyId: string,
  ) {

    const rows =
      await this.budgetRepo.query(
        `
        SELECT
          b.id,

          CASE
            WHEN
              b.revision_no IS NULL
              OR b.revision_no = 0
            THEN b.name

            ELSE
              REGEXP_REPLACE(
                b.name,
                '\\s*\\(Revisi.*\\)',
                ''
              )
              ||
              ' (Revisi '
              ||
              b.revision_no
              ||
              ')'
          END AS name,

          b.period_year,
          b.period_month,
          b.status,
          b.total_budget,
          b.is_revision,
          b.parent_budget_id,
          latest_approval.status AS approval_status,

          ba.id AS allocation_id,
          ba.name AS allocation_name,
          ba.company_unit_uuid,

          COALESCE(
            json_agg(
              jsonb_build_object(
                'id',
                bi.id,

                'budget_amount',
                bi.budget_amount,

                'expense_category_id',
                bi.expense_category_id,

                'expense_category_description',
                ec.description,

                'expense_category_name',
                ec.name,

                'expense_type_id',
                bi.expense_type_id,

                'expense_type_description',
                et.description,

                'expense_type_name',
                et.name,

                'note',
                bi.note,

                'realization_total',
                COALESCE(
                  br.total_realization,
                  0
                )
              )
            )
            FILTER (
              WHERE bi.id IS NOT NULL
            ),
            '[]'
          ) AS items

        FROM finance.budgets b

        LEFT JOIN finance.budget_allocations ba
          ON ba.budget_id = b.id

        LEFT JOIN LATERAL (
          SELECT ar.status
          FROM companies.approval_requests ar
          WHERE ar.company_id = b.company_id
            AND ar.reference_id = b.id
          ORDER BY ar.created_at DESC
          LIMIT 1
        ) latest_approval ON TRUE

        LEFT JOIN finance.budget_items bi
          ON bi.allocation_id = ba.id

        LEFT JOIN finance.expense_categories ec
          ON ec.id = bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id = bi.expense_type_id

        LEFT JOIN (
          SELECT
            budget_item_id,
            SUM(amount) AS total_realization

          FROM finance.budget_realizations

          GROUP BY
            budget_item_id
        ) br
          ON br.budget_item_id = bi.id

        WHERE
          b.company_id = $1

        GROUP BY
          b.id,
          b.name,
          b.period_year,
          b.period_month,
          b.status,
          b.total_budget,
          b.is_revision,
          b.parent_budget_id,
          latest_approval.status,
          b.revision_no,
          ba.id,
          ba.name,
          ba.company_unit_uuid

        ORDER BY
          b.period_year DESC,
          b.period_month DESC,
          b.revision_no DESC
        `,
        [
          companyId,
        ],
      );

    const budgets:
      Record<string, any> = {};

    for (
      const row of rows
    ) {

      if (!budgets[row.id]) {

        budgets[row.id] = {

          id:
            row.id,

          name:
            row.name,

          period_year:
            row.period_year,

          period_month:
            row.period_month,

          status:
            row.status,

          is_revision:
            row.is_revision,

          parent_budget_id:
            row.parent_budget_id,

          approval_status:
            row.approval_status,

          total_budget:
            Number(
              row.total_budget ?? 0,
            ),

          allocations:
            [],
        };
      }

      budgets[row.id]
        .allocations
        .push({

          id:
            row.allocation_id,

          name:
            row.allocation_name,

          company_unit_uuid:
            row.company_unit_uuid,

          items:
            typeof row.items === "string"
              ? JSON.parse(row.items)
              : row.items,
        });
    }

    return Object.values(
      budgets,
    );
  }


  // ====================================================================
  // FIND ONE
  // ====================================================================

  async findOne(
    id: string,
    ctx: any,
  ) {

    const rows =
      await this.budgetRepo.query(
        `
        SELECT
          b.id,
          b.name,
          b.period_year,
          b.period_month,
          b.status,
          b.total_budget,
          b.is_revision,
          b.parent_budget_id,
          latest_approval.status AS approval_status,

          ba.id AS allocation_id,
          ba.name AS allocation_name,
          ba.company_unit_uuid,

          COALESCE(
            json_agg(
              jsonb_build_object(
                'id',
                bi.id,

                'budget_amount',
                bi.budget_amount,

                'expense_category_id',
                bi.expense_category_id,

                'expense_category_description',
                ec.description,

                'expense_category_name',
                ec.name,

                'expense_type_id',
                bi.expense_type_id,

                'expense_type_description',
                et.description,

                'expense_type_name',
                et.name,

                'note',
                bi.note,

                'realization_total',
                COALESCE(
                  br.total_realization,
                  0
                )
              )
            )
            FILTER (
              WHERE bi.id IS NOT NULL
            ),
            '[]'
          ) AS items

        FROM finance.budgets b

        LEFT JOIN finance.budget_allocations ba
          ON ba.budget_id = b.id

        LEFT JOIN LATERAL (
          SELECT ar.status
          FROM companies.approval_requests ar
          WHERE ar.company_id = b.company_id
            AND ar.reference_id = b.id
          ORDER BY ar.created_at DESC
          LIMIT 1
        ) latest_approval ON TRUE

        LEFT JOIN finance.budget_items bi
          ON bi.allocation_id = ba.id

        LEFT JOIN finance.expense_categories ec
          ON ec.id = bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id = bi.expense_type_id

        LEFT JOIN (
          SELECT
            budget_item_id,
            SUM(amount) AS total_realization

          FROM finance.budget_realizations

          GROUP BY
            budget_item_id
        ) br
          ON br.budget_item_id = bi.id

        WHERE
          b.id = $1
          AND b.company_id = $2

        GROUP BY
          b.id,
          b.name,
          b.period_year,
          b.period_month,
          b.status,
          b.total_budget,
          b.is_revision,
          b.parent_budget_id,
          latest_approval.status,
          ba.id,
          ba.name,
          ba.company_unit_uuid

        ORDER BY
          ba.name
        `,
        [
          id,
          ctx.company_id,
        ],
      );

    if (
      !rows ||
      rows.length === 0
    ) {
      throw new NotFoundException(
        "Anggaran tidak ditemukan",
      );
    }

    const result: any = {

      id:
        rows[0].id,

      name:
        rows[0].name,

      period_year:
        rows[0].period_year,

      period_month:
        rows[0].period_month,

      status:
        rows[0].status,

      total_budget:
        Number(rows[0].total_budget ?? 0),

      is_revision:
        rows[0].is_revision,

      parent_budget_id:
        rows[0].parent_budget_id,

      approval_status:
        rows[0].approval_status,

      allocations:
        [],
    };

    for (
      const row of rows
    ) {

      result.allocations.push({

        id:
          row.allocation_id,

        name:
          row.allocation_name,

        company_unit_uuid:
          row.company_unit_uuid,

        items:
          typeof row.items === "string"
            ? JSON.parse(row.items)
            : row.items,
      });
    }

    return result;
  }


  // ====================================================================
  // FIND ONE BUDGET ITEM
  // ====================================================================

  async findItem(
    itemId: string,
    ctx: any,
  ) {

    const rows =
      await this.itemRepo.query(
        `
        SELECT
          bi.id,

          bi.budget_id,
          bi.allocation_id,

          bi.budget_amount,
          bi.note,

          bi.expense_category_id,
          ec.name AS expense_category_name,
          ec.description AS expense_category_description,

          bi.expense_type_id,
          et.name AS expense_type_name,
          et.description AS expense_type_description,

          b.name AS budget_name,
          b.period_year,
          b.period_month,
          b.status AS budget_status,

          ba.name AS allocation_name,
          ba.company_unit_uuid,

          COALESCE(
            br.total_realization,
            0
          ) AS realization_total

        FROM finance.budget_items bi

        INNER JOIN finance.budgets b
          ON b.id = bi.budget_id

        LEFT JOIN finance.budget_allocations ba
          ON ba.id = bi.allocation_id

        LEFT JOIN finance.expense_categories ec
          ON ec.id = bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id = bi.expense_type_id

        LEFT JOIN (
          SELECT
            budget_item_id,
            SUM(amount) AS total_realization

          FROM finance.budget_realizations

          GROUP BY
            budget_item_id
        ) br
          ON br.budget_item_id = bi.id

        WHERE
          bi.id = $1
          AND b.company_id = $2

        LIMIT 1
        `,
        [
          itemId,
          ctx.company_id,
        ],
      );

    if (
      !rows ||
      rows.length === 0
    ) {
      throw new NotFoundException(
        "Item anggaran tidak ditemukan",
      );
    }

    const row =
      rows[0];

    const budgetAmount =
      Number(
        row.budget_amount ?? 0,
      );

    const realizationTotal =
      Number(
        row.realization_total ?? 0,
      );

    return {

      id:
        row.id,

      budget_id:
        row.budget_id,

      allocation_id:
        row.allocation_id,

      allocation_name:
        row.allocation_name,

      company_unit_uuid:
        row.company_unit_uuid,

      budget_name:
        row.budget_name,

      period_year:
        row.period_year,

      period_month:
        row.period_month,

      budget_status:
        row.budget_status,

      expense_category_id:
        row.expense_category_id,

      expense_category_name:
        row.expense_category_name,

      expense_category_description:
        row.expense_category_description,

      expense_type_id:
        row.expense_type_id,

      expense_type_name:
        row.expense_type_name,

      expense_type_description:
        row.expense_type_description,

      budget_amount:
        budgetAmount,

      realization_total:
        realizationTotal,

      remaining:
        budgetAmount -
        realizationTotal,

      note:
        row.note,
    };
  }


  // ====================================================================
  // GET BUDGET HISTORY
  // ====================================================================

  async getHistory(
    budgetId: string,
    ctx: any,
  ) {

    const budget =
      await this.budgetRepo.findOne({
        where: {
          id:
            budgetId,

          companyId:
            ctx.company_id,
        },
      });

    if (!budget) {
      throw new NotFoundException(
        "Anggaran tidak ditemukan",
      );
    }

    const rootId =
      budget.parentBudgetId ??
      budget.id;

    const rows =
      await this.budgetRepo.query(
        `
        SELECT
          b.id,
          b.name,
          b.status,
          b.period_year,
          b.period_month,
          b.total_budget,

          b.revision_no,
          b.is_revision,
          b.parent_budget_id,

          b.created_at,

          COALESCE(
            (
              SELECT
                SUM(br.amount)

              FROM finance.budget_realizations br

              INNER JOIN finance.budget_items bi
                ON bi.id = br.budget_item_id

              WHERE
                bi.budget_id = b.id
            ),
            0
          ) AS total_realization

        FROM finance.budgets b

        WHERE
          b.company_id = $1

          AND (
            b.id = $2
            OR b.parent_budget_id = $2
          )

        ORDER BY
          b.revision_no ASC,
          b.created_at ASC
        `,
        [
          ctx.company_id,
          rootId,
        ],
      );

    return {

      budget_id:
        budget.id,

      root_budget_id:
        rootId,

      history:
        rows.map(
          (row: any) => ({

            id:
              row.id,

            name:
              row.name,

            status:
              row.status,

            period_year:
              Number(
                row.period_year,
              ),

            period_month:
              Number(
                row.period_month,
              ),

            version:
              Number(
                row.revision_no ?? 0,
              ),

            is_revision:
              Boolean(
                row.is_revision,
              ),

            total_amount:
              Number(
                row.total_budget ?? 0,
              ),

            total_realization:
              Number(
                row.total_realization ?? 0,
              ),

            created_at:
              row.created_at,
          }),
        ),
    };
  }


  // ====================================================================
  // GET BUDGET TEMPLATE
  // ====================================================================

  async getBudgetTemplate(
    id: string,
    ctx: any,
  ) {

    const rows =
      await this.budgetRepo.query(
        `
        SELECT
          ba.name AS allocation_name,
          ba.company_unit_uuid,

          bi.expense_category_id,
          ec.name AS expense_category_name,

          bi.expense_type_id,
          et.name AS expense_type_name,

          bi.budget_amount,
          bi.note

        FROM finance.budgets b

        JOIN finance.budget_allocations ba
          ON ba.budget_id = b.id

        JOIN finance.budget_items bi
          ON bi.allocation_id = ba.id

        LEFT JOIN finance.expense_categories ec
          ON ec.id = bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id = bi.expense_type_id

        WHERE
          b.id = $1
          AND b.company_id = $2

        ORDER BY
          ba.name,
          ec.name,
          et.name
        `,
        [
          id,
          ctx.company_id,
        ],
      );

    if (
      !rows ||
      rows.length === 0
    ) {
      throw new NotFoundException(
        "Template anggaran tidak ditemukan",
      );
    }

    const allocations:
      Record<string, any> = {};

    for (
      const row of rows
    ) {

      const key =
        row.allocation_name;

      if (!allocations[key]) {

        allocations[key] = {

          name:
            row.allocation_name,

          company_unit_uuid:
            row.company_unit_uuid,

          items:
            [],
        };
      }

      allocations[key]
        .items
        .push({

          expense_category_id:
            row.expense_category_id,

          expense_type_id:
            row.expense_type_id,

          budget_amount:
            Number(
              row.budget_amount,
            ),

          description:
            row.note,
        });
    }

    return {
      allocations:
        Object.values(
          allocations,
        ),
    };
  }


  // ====================================================================
  // CREATE BUDGET
  // ====================================================================

  async create(
    dto: CreateBudgetDto,
    ctx: any,
  ) {

    return this.budgetRepo.manager.transaction(async (manager) => {

    const period =
      await manager.findOne(AccountingPeriod, {
        where: {

          id:
            dto.accounting_period_id,

          company_id:
            ctx.company_id,

          status:
            In([
              "open",
              "prepared",
            ]),
        },
        lock: { mode: "pessimistic_write" },
      });

    if (!period) {
      throw new NotFoundException(
        "Periode tidak valid",
      );
    }

    if (
      !dto.allocations ||
      !dto.allocations.length
    ) {
      throw new ConflictException(
        "Minimal satu alokasi anggaran harus diisi",
      );
    }

    const activeBudget = await manager.findOne(Budget, {
      where: {
        companyId: ctx.company_id,
        accountingPeriodId: period.id,
        status: "active",
      },
      lock: { mode: "pessimistic_write" },
    });

    if (activeBudget) {
      const rootId = activeBudget.parentBudgetId ?? activeBudget.id;
      const revisionDraft = await manager.findOne(Budget, {
        where: {
          companyId: ctx.company_id,
          parentBudgetId: rootId,
          isRevision: true,
          status: "draft",
        },
        order: { revisionNo: "DESC" },
        lock: { mode: "pessimistic_write" },
      });

      const savedRevision = await this.prepareRevisionDraft(
        manager,
        activeBudget,
        dto.allocations,
        ctx,
        revisionDraft,
      );

      return {
        ...savedRevision,
        is_revision: true,
        allocation_added: true,
        approval_required: false,
        requires_approval: true,
      };
    }

    const existingRows =
      await manager.query(
        `
        SELECT
          ba.company_unit_uuid,
          ba.name,
          b.id AS budget_id,
          b.status

        FROM finance.budgets b

        INNER JOIN finance.budget_allocations ba
          ON ba.budget_id = b.id

        WHERE
          b.company_id = $1
          AND b.accounting_period_id = $2
          AND b.status IN (
            'draft',
            'active',
            'prepared'
          )
        `,
        [
          ctx.company_id,
          period.id,
        ],
      );

    const existingEntityIds =
      new Set<string>();

    for (
      const row of existingRows
    ) {

      existingEntityIds.add(this.allocationIdentity(row));
    }

    const requestedEntityIds =
      new Set<string>();

    for (
      const allocation of dto.allocations
    ) {

      const entityId = this.allocationIdentity(allocation);

      if (
        requestedEntityIds.has(
          entityId,
        )
      ) {
        throw new ConflictException(
          "Alokasi yang sama tidak boleh dimasukkan lebih dari satu kali.",
        );
      }

      requestedEntityIds.add(
        entityId,
      );
    }

    for (
      const entityId of requestedEntityIds
    ) {

      if (
        existingEntityIds.has(
          entityId,
        )
      ) {

        const allocationName = dto.allocations.find(
          (allocation) => this.allocationIdentity(allocation) === entityId,
        )?.name ?? entityId;

        throw new ConflictException(
          `Alokasi ${allocationName} untuk periode ${period.month}/${period.year} sudah tersedia.`,
        );
      }
    }

    const existingDraft = await manager.findOne(Budget, {
      where: {
        companyId: ctx.company_id,
        accountingPeriodId: period.id,
        status: "draft",
        isRevision: false,
      },
      order: { createdAt: "ASC" },
      lock: { mode: "pessimistic_write" },
    });

    if (existingDraft) {
      const pendingDraftApproval = await manager.query(
        `SELECT id FROM companies.approval_requests
         WHERE company_id = $1::uuid AND reference_id = $2::uuid AND status = 'pending'
         LIMIT 1`,
        [ctx.company_id, existingDraft.id],
      );
      if (pendingDraftApproval.length) {
        throw new ConflictException("Draft periode ini sedang menunggu approval dan belum dapat ditambah alokasinya.");
      }

      const currentDraftAllocations = await this.readAllocationSnapshot(manager, existingDraft.id);
      const savedDraft = await this.saveAllocationSnapshot(
        manager,
        existingDraft,
        [...currentDraftAllocations, ...dto.allocations],
      );
      if (!existingDraft.name && dto.name) {
        existingDraft.name = dto.name;
        await manager.save(Budget, existingDraft);
      }

      return {
        ...savedDraft,
        allocation_added: true,
        is_revision: false,
      };
    }

    const total =
      dto.allocations.reduce(
        (
          sum,
          allocation,
        ) =>
          sum +
          allocation.items.reduce(
            (
              itemSum,
              item,
            ) =>
              itemSum +
              Number(
                item.budget_amount ||
                0,
              ),
            0,
          ),
        0,
      );

    const budget =
      await manager.save(Budget, manager.create(Budget, {

        companyId:
          ctx.company_id,

        accountingPeriodId:
          period.id,

        period_year:
          period.year,

        period_month:
          period.month,

        name:
          dto.name,

        status:
          "draft",

        total_budget:
          total,

        revisionNo:
          0,

        isRevision:
          false,
      }));

    for (
      const allocationDto of dto.allocations
    ) {

      const allocation =
        await manager.save(BudgetAllocation, manager.create(BudgetAllocation, {

          budget_id:
            budget.id,

          name:
            allocationDto.name,

          company_unit_uuid:
            allocationDto.company_unit_uuid ||
            null,
        }));

      const items =
        allocationDto.items.map(
          (item) => ({

            budgetId:
              budget.id,

            allocationId:
              allocation.id,

            expenseCategoryId:
              item.expense_category_id,

            expenseTypeId:
              item.expense_type_id,

            budget_amount:
              Number(
                item.budget_amount ||
                0,
              ),

            note:
              item.description ||
              undefined,
          }),
        );

      await manager.save(BudgetItem, items.map((item) => manager.create(BudgetItem, item)));
    }

    return budget;
    });
  }


  // ====================================================================
  // UPDATE EXISTING DRAFT
  // ====================================================================

  async updateDraft(
    budgetId: string,
    dto: CreateBudgetDto,
    ctx: any,
  ) {
    return this.budgetRepo.manager.transaction(async (manager) => {
      const budget = await manager.findOne(Budget, {
        where: {
          id: budgetId,
          companyId: ctx.company_id,
        },
        lock: { mode: "pessimistic_write" },
      });

      if (!budget) {
        throw new NotFoundException("Anggaran tidak ditemukan.");
      }
      if (budget.status !== "draft" || budget.isRevision) {
        throw new ConflictException("Hanya Draft Anggaran baru yang dapat diubah dari halaman ini.");
      }
      if (!dto.allocations?.length) {
        throw new ConflictException("Minimal satu alokasi anggaran harus diisi.");
      }
      if (dto.accounting_period_id !== budget.accountingPeriodId) {
        throw new ConflictException("Periode Draft tidak dapat diganti. Buat Draft pada periode yang baru.");
      }

      const pendingApproval = await manager.query(
        `SELECT id FROM companies.approval_requests
         WHERE company_id = $1::uuid AND reference_id = $2::uuid AND status = 'pending'
         LIMIT 1`,
        [ctx.company_id, budget.id],
      );
      if (pendingApproval.length) {
        throw new ConflictException("Draft sedang menunggu approval dan belum dapat diubah.");
      }

      const duplicateRows = await manager.query(
        `SELECT ba.company_unit_uuid, ba.name
         FROM finance.budgets b
         INNER JOIN finance.budget_allocations ba ON ba.budget_id = b.id
         WHERE b.company_id = $1::uuid
           AND b.accounting_period_id = $2::uuid
           AND b.id <> $3::uuid
           AND b.status IN ('draft', 'active', 'prepared')`,
        [ctx.company_id, budget.accountingPeriodId, budget.id],
      );
      const unavailableEntities = new Set<string>(
        duplicateRows.map((row: any) => this.allocationIdentity(row)),
      );
      const requestedEntities = new Set<string>();

      for (const allocation of dto.allocations) {
        const entityId = this.allocationIdentity(allocation);
        if (requestedEntities.has(entityId)) {
          throw new ConflictException("Alokasi yang sama tidak boleh dimasukkan lebih dari satu kali.");
        }
        requestedEntities.add(entityId);
        if (unavailableEntities.has(entityId)) {
          throw new ConflictException(`Alokasi ${allocation.name} sudah memiliki anggaran pada periode ini.`);
        }
        if (!allocation.items?.length) {
          throw new ConflictException(`Alokasi ${allocation.name} harus memiliki minimal satu jenis pengeluaran.`);
        }
      }

      const period = await manager.findOne(AccountingPeriod, {
        where: { id: budget.accountingPeriodId, company_id: ctx.company_id },
      });
      if (!period || !["open", "prepared"].includes(period.status)) {
        throw new ConflictException("Periode anggaran tidak dapat diubah.");
      }

      const total = dto.allocations.reduce(
        (sum, allocation) => sum + allocation.items.reduce(
          (itemSum, item) => itemSum + Number(item.budget_amount || 0), 0,
        ),
        0,
      );

      await manager.delete(BudgetItem, { budgetId: budget.id });
      await manager.delete(BudgetAllocation, { budget_id: budget.id });

      for (const allocationDto of dto.allocations) {
        const allocation = await manager.save(BudgetAllocation, manager.create(BudgetAllocation, {
          budget_id: budget.id,
          name: allocationDto.name,
          company_unit_uuid: allocationDto.company_unit_uuid || null,
        }));

        const items = allocationDto.items.map((item) => manager.create(BudgetItem, {
          budgetId: budget.id,
          allocationId: allocation.id,
          expenseCategoryId: item.expense_category_id,
          expenseTypeId: item.expense_type_id,
          budget_amount: Number(item.budget_amount || 0),
          note: item.description || undefined,
        }));
        await manager.save(BudgetItem, items);
      }

      budget.name = dto.name;
      budget.total_budget = total;
      return manager.save(Budget, budget);
    });
  }


  // ====================================================================
  // FINALIZE BUDGET
  //
  // DRAFT
  //   |
  //   +-- approval tidak diperlukan --> ACTIVE
  //   |
  //   +-- approval diperlukan --------> DRAFT
  //                                      |
  //                                      +--> approval
  //
  // Setelah approval APPROVED:
  //
  // DRAFT --> ACTIVE
  //
  // Approval request menggunakan:
  //
  // approval_requests.reference_id = budget.id
  // approval_requests.requester_id = ctx.user_id
  // ====================================================================

  async finalizeBudget(
    budgetId: string,
    ctx: any,
  ) {

    return this.budgetRepo.manager.transaction(
      async (manager) => {

        // ============================================================
        // AMBIL BUDGET
        // ============================================================

        const budget =
          await manager.findOne(
            Budget,
            {
              where: {

                id:
                  budgetId,

                companyId:
                  ctx.company_id,
              },
              lock: { mode: "pessimistic_write" },
            },
          );

        if (!budget) {
          throw new NotFoundException(
            "Anggaran tidak ditemukan",
          );
        }

        // ============================================================
        // HANYA DRAFT
        // ============================================================

        if (
          budget.status !== "draft"
        ) {
          throw new ConflictException(
            "Hanya anggaran DRAFT yang dapat difinalisasi.",
          );
        }

        // ============================================================
        // CEK PERIODE
        // ============================================================

        const period =
          await manager.findOne(
            AccountingPeriod,
            {
              where: {

                id:
                  budget.accountingPeriodId,

                company_id:
                  ctx.company_id,
              },
            },
          );

        if (!period) {
          throw new NotFoundException(
            "Periode anggaran tidak ditemukan.",
          );
        }

        if (
          ![
            "open",
            "prepared",
          ].includes(
            period.status,
          )
        ) {
          throw new ConflictException(
            "Periode tidak dapat difinalisasi.",
          );
        }

        // ============================================================
        // AMBIL ALLOCATION
        // ============================================================

        const allocations =
          await manager.find(
            BudgetAllocation,
            {
              where: {
                budget_id:
                  budget.id,
              },
            },
          );

        if (
          !allocations.length
        ) {
          throw new ConflictException(
            "Anggaran belum memiliki alokasi.",
          );
        }

        // ============================================================
        // ALokasi tambahan pada periode aktif menjadi revisi.
        // Draft lama yang dibuat sebelum alur ini juga dikonversi agar
        // tidak mencoba membuat anggaran aktif kedua untuk periode sama.
        // ============================================================

        const activeBudget = await manager.findOne(Budget, {
          where: {
            companyId: ctx.company_id,
            accountingPeriodId: period.id,
            status: "active",
          },
          lock: { mode: "pessimistic_write" },
        });

        if (budget.isRevision) {
          if (!activeBudget) {
            throw new ConflictException("Anggaran aktif asal revisi tidak ditemukan untuk periode ini.");
          }
          const rootId = activeBudget.parentBudgetId ?? activeBudget.id;
          if (budget.parentBudgetId !== rootId) {
            throw new ConflictException("Revisi ini tidak lagi mengacu pada versi anggaran aktif.");
          }
        } else if (activeBudget) {
          const pendingRevision = await manager.query(
            `SELECT b.id
             FROM finance.budgets b
             INNER JOIN companies.approval_requests ar
               ON ar.company_id = b.company_id
              AND ar.reference_id = b.id
              AND ar.status = 'pending'
             WHERE b.company_id = $1::uuid
               AND b.accounting_period_id = $2::uuid
               AND b.is_revision = TRUE
               AND b.status = 'draft'
             LIMIT 1`,
            [ctx.company_id, period.id],
          );
          if (pendingRevision.length) {
            throw new ConflictException("Revisi periode ini sedang menunggu approval.");
          }

          const additionalAllocations = await this.readAllocationSnapshot(manager, budget.id);
          await this.prepareRevisionDraft(
            manager,
            activeBudget,
            additionalAllocations,
            ctx,
            budget,
          );
        } else {
          const existingRows = await manager.query(
            `SELECT ba.company_unit_uuid, ba.name
             FROM finance.budgets b
             INNER JOIN finance.budget_allocations ba ON ba.budget_id = b.id
             WHERE b.company_id = $1 AND b.accounting_period_id = $2
               AND b.status IN ('active', 'prepared') AND b.id <> $3`,
            [ctx.company_id, period.id, budget.id],
          );
          const existingEntityIds = new Set<string>(
            existingRows.map((row: any) => this.allocationIdentity(row)),
          );
          for (const allocation of allocations) {
            if (existingEntityIds.has(this.allocationIdentity(allocation))) {
              throw new ConflictException(
                `Alokasi ${allocation.name || "ini"} sudah memiliki anggaran pada periode ${period.month}/${period.year}.`,
              );
            }
          }
        }

        // ============================================================
        // HITUNG TOTAL
        // ============================================================

        const totalResult =
          await manager
            .createQueryBuilder(
              BudgetItem,
              "bi",
            )
            .select(
              "SUM(bi.budget_amount)",
              "total",
            )
            .where(
              "bi.budget_id = :budgetId",
              {
                budgetId:
                  budget.id,
              },
            )
            .getRawOne();

        const total =
          Number(
            totalResult?.total || 0,
          );

        if (
          total <= 0
        ) {
          throw new ConflictException(
            "Total anggaran harus lebih besar dari 0.",
          );
        }

        // ============================================================
        // VALIDASI MENU
        // ============================================================

        const menuRows = ctx.menu_id
          ? [{ id: ctx.menu_id }]
          : await manager.query(
              `
              SELECT id
              FROM core.menus
              WHERE is_active = TRUE
                AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/keuangan/anggaran'
              ORDER BY is_base_menu DESC, order_number ASC
              LIMIT 1
              `,
            );
        const menuId = ctx.menu_id || menuRows?.[0]?.id;

        if (!menuId) {
          throw new ConflictException(
            "Menu Anggaran tidak ditemukan pada konfigurasi menu.",
          );
        }

        // ============================================================
        // VALIDASI REQUESTER
        // ============================================================

        if (!ctx.user_id) {
          throw new ConflictException(
            "User ID tidak ditemukan pada context.",
          );
        }

        // ============================================================
        // CEK / START APPROVAL
        //
        // PENTING:
        //
        // reference_id = budget.id
        //
        // Tidak lagi menggunakan:
        //
        // entity_type
        // entity_id
        // requested_by
        // metadata
        //
        // Karena kolom tersebut memang tidak ada
        // pada schema approval_requests final.
        // ============================================================

        const approvalResult =
          await this.approvalEngine.startApproval(
            {
              company_id:
                ctx.company_id,

              menu_id:
                menuId,

              reference_id:
                budget.id,

              requester_id:
                ctx.user_id,
            },

            undefined,

            manager,
          );

        // ============================================================
        // APPROVAL DIPERLUKAN
        //
        // Budget tetap DRAFT.
        // ============================================================

        if (
          approvalResult.required
        ) {

          budget.total_budget =
            total;

          const saved =
            await manager.save(
              Budget,
              budget,
            );

          return {

            ...saved,

            approval_required:
              true,

            approval_status:
              approvalResult.status,

            approval_request_id:
              approvalResult.request_id ??
              null,

            approval_current_step:
              approvalResult.current_step ??
              null,
          };
        }

        // ============================================================
        // APPROVAL TIDAK DIPERLUKAN
        //
        // Langsung ACTIVE.
        // ============================================================

        budget.status =
          "active";

        budget.total_budget =
          total;

        const finalized =
          await manager.save(
            Budget,
            budget,
          );

        return {

          ...finalized,

          approval_required:
            false,

          approval_status:
            "NOT_REQUIRED",

          approval_request_id:
            null,

          approval_current_step:
            null,
        };
      },
    );
  }


  // ====================================================================
  // ACTIVATE BUDGET AFTER APPROVAL
  // ====================================================================

  async activateAfterApproval(
    budgetId: string,
    companyId: string,
  ) {

    return this.budgetRepo.manager.transaction(
      async (manager) => {

        const budget =
          await manager.findOne(
            Budget,
            {
              where: {

                id:
                  budgetId,

                companyId:
                  companyId,
              },
            },
          );

        if (!budget) {
          throw new NotFoundException(
            "Anggaran tidak ditemukan.",
          );
        }

        // ============================================================
        // IDEMPOTENT
        // ============================================================

        if (
          budget.status === "active"
        ) {
          return budget;
        }

        // ============================================================
        // HARUS DRAFT
        // ============================================================

        if (
          budget.status !== "draft"
        ) {
          throw new ConflictException(
            `Anggaran dengan status ${budget.status} tidak dapat diaktifkan.`,
          );
        }

        // ============================================================
        // CEK PERIODE
        // ============================================================

        const period =
          await manager.findOne(
            AccountingPeriod,
            {
              where: {

                id:
                  budget.accountingPeriodId,

                company_id:
                  companyId,
              },
            },
          );

        if (!period) {
          throw new NotFoundException(
            "Periode anggaran tidak ditemukan.",
          );
        }

        if (
          ![
            "open",
            "prepared",
          ].includes(
            period.status,
          )
        ) {
          throw new ConflictException(
            "Periode anggaran sudah tidak dapat diaktifkan.",
          );
        }

        // ============================================================
        // CEK TOTAL
        // ============================================================

        const totalResult =
          await manager
            .createQueryBuilder(
              BudgetItem,
              "bi",
            )
            .select(
              "SUM(bi.budget_amount)",
              "total",
            )
            .where(
              "bi.budget_id = :budgetId",
              {
                budgetId:
                  budget.id,
              },
            )
            .getRawOne();

        const total =
          Number(
            totalResult?.total || 0,
          );

        if (
          total <= 0
        ) {
          throw new ConflictException(
            "Total anggaran harus lebih besar dari 0.",
          );
        }

        // ============================================================
        // CEK DUPLIKASI ACTIVE
        // ============================================================

        const existingRows =
          await manager.query(
            `
            SELECT
              ba.company_unit_uuid,
              ba.name

            FROM finance.budgets b

            INNER JOIN finance.budget_allocations ba
              ON ba.budget_id = b.id

            WHERE
              b.company_id = $1
              AND b.accounting_period_id = $2
              AND b.status = 'active'
              AND b.id <> $3
            `,
            [
              companyId,
              period.id,
              budget.id,
            ],
          );

        const existingEntityIds =
          new Set<string>();

        for (
          const row of existingRows
        ) {

          existingEntityIds.add(this.allocationIdentity(row));
        }

        const allocations =
          await manager.find(
            BudgetAllocation,
            {
              where: {
                budget_id:
                  budget.id,
              },
            },
          );

        for (
          const allocation of allocations
        ) {

          const entityId = this.allocationIdentity(allocation);

          if (
            existingEntityIds.has(
              entityId,
            )
          ) {
            throw new ConflictException(
              `Alokasi ${allocation.name || entityId} sudah memiliki anggaran aktif untuk periode ${period.month}/${period.year}.`,
            );
          }
        }

        // ============================================================
        // AKTIFKAN
        // ============================================================

        budget.status =
          "active";

        budget.total_budget =
          total;

        return manager.save(
          Budget,
          budget,
        );
      },
    );
  }


  // ====================================================================
  // REVISE BUDGET
  // ====================================================================

  async reviseBudget(
    oldBudgetId: string,
    dto: any,
    ctx: any,
  ) {

    return this.budgetRepo.manager.transaction(
      async (manager) => {

        const oldBudget =
          await manager.findOne(
            Budget,
            {
              where: {

                id:
                  oldBudgetId,

                companyId:
                  ctx.company_id,
              },
              lock: { mode: "pessimistic_write" },
            },
          );

        if (!oldBudget) {
          throw new NotFoundException(
            "Anggaran tidak ditemukan.",
          );
        }

        if (
          oldBudget.status !== "active"
        ) {
          throw new ConflictException(
            "Revisi hanya dapat diajukan dari anggaran yang sedang aktif.",
          );
        }

        let revisionAllocations = Array.isArray(dto?.allocations) ? dto.allocations : [];

        // The earlier web revision form submitted a flat `items` array. Keep
        // accepting it while assigning each item back to its existing allocation.
        if (!revisionAllocations.length && Array.isArray(dto?.items) && dto.items.length) {
          const originalAllocations = await manager.find(BudgetAllocation, { where: { budget_id: oldBudget.id } });
          const originalItems = await manager.find(BudgetItem, { where: { budgetId: oldBudget.id } });
          const grouped = new Map<string, { name: string; company_unit_uuid: string | null; items: any[] }>();
          for (const allocation of originalAllocations) {
            grouped.set(allocation.id, { name: allocation.name, company_unit_uuid: allocation.company_unit_uuid ?? null, items: [] });
          }
          for (const item of dto.items) {
            const matched = originalItems.find((source) => source.expenseCategoryId === item.expense_category_id && source.expenseTypeId === item.expense_type_id);
            const allocationId = item.allocation_id ?? matched?.allocationId ?? originalAllocations[0]?.id;
            const allocation = originalAllocations.find((source) => source.id === allocationId);
            const key = allocationId ?? "legacy-allocation";
            const target = grouped.get(key) ?? { name: allocation?.name ?? oldBudget.name ?? "Anggaran", company_unit_uuid: allocation?.company_unit_uuid ?? null, items: [] };
            target.items.push(item);
            grouped.set(key, target);
          }
          revisionAllocations = [...grouped.values()].filter((allocation) => allocation.items.length > 0);
        }

        if (!revisionAllocations.length) {
          throw new ConflictException(
            "Minimal satu alokasi revisi harus diisi.",
          );
        }

        const rootId =
          oldBudget.parentBudgetId ??
          oldBudget.id;

        const existingRevisionDraft = await manager.findOne(Budget, {
          where: {
            companyId: ctx.company_id,
            parentBudgetId: rootId,
            isRevision: true,
            status: "draft",
          },
          order: { revisionNo: "DESC" },
          lock: { mode: "pessimistic_write" },
        });

        if (existingRevisionDraft) {
          const pendingApproval = await manager.query(
            `SELECT id FROM companies.approval_requests
             WHERE company_id = $1::uuid AND reference_id = $2::uuid AND status = 'pending'
             LIMIT 1`,
            [ctx.company_id, existingRevisionDraft.id],
          );
          if (pendingApproval.length) {
            throw new ConflictException("Revisi untuk periode ini sedang menunggu approval.");
          }
        }

        const lastRevision = existingRevisionDraft ?? await manager
          .createQueryBuilder(Budget, "b")
          .where("(b.id = :rootId OR b.parentBudgetId = :rootId)", { rootId })
          .orderBy("b.revisionNo", "DESC")
          .addOrderBy("b.createdAt", "DESC")
          .getOne();

        const nextRevisionNo = existingRevisionDraft
          ? Number(existingRevisionDraft.revisionNo)
          : Number(lastRevision?.revisionNo ?? 0) + 1;

        const requestedEntityIds =
          new Set<string>();

        for (
          const allocation of revisionAllocations
        ) {

          const entityId = this.allocationIdentity(allocation);

          if (
            requestedEntityIds.has(
              entityId,
            )
          ) {
            throw new ConflictException(
              "Alokasi yang sama tidak boleh dimasukkan lebih dari satu kali.",
            );
          }

          requestedEntityIds.add(
            entityId,
          );
        }

        const revisionBudget = existingRevisionDraft ?? manager.create(Budget, {

              companyId:
                ctx.company_id,

              accountingPeriodId:
                oldBudget.accountingPeriodId,

              period_year:
                oldBudget.period_year,

              period_month:
                oldBudget.period_month,

              name:
                (
                  oldBudget.name ??
                  "Anggaran"
                ).replace(
                  /\s*\(Revisi.*\)$/,
                  "",
                ) +
                ` (Revisi ${nextRevisionNo})`,

              status:
                "draft",

              total_budget:
                0,

              parentBudgetId:
                rootId,

              revisionNo:
                nextRevisionNo,

              isRevision:
                true,
            });

        if (existingRevisionDraft) {
          await manager.delete(BudgetItem, { budgetId: revisionBudget.id });
          await manager.delete(BudgetAllocation, { budget_id: revisionBudget.id });
          revisionBudget.name = `${(oldBudget.name ?? "Anggaran").replace(/\s*\(Revisi.*\)$/, "")} (Revisi ${nextRevisionNo})`;
        } else {
          await manager.save(Budget, revisionBudget);
        }

        let total = 0;

        for (
          const allocationDto of revisionAllocations
        ) {

          if (
            !allocationDto.items ||
            !allocationDto.items.length
          ) {
            continue;
          }

          const allocation =
            manager.create(
              BudgetAllocation,
              {

                budget_id:
                  revisionBudget.id,

                name:
                  allocationDto.name,

                company_unit_uuid:
                  allocationDto.company_unit_uuid ??
                  null,
              },
            );

          await manager.save(
            BudgetAllocation,
            allocation,
          );

          const items =
            allocationDto.items.map(
              (item: any) => {

                const amount =
                  Number(
                    item.budget_amount ?? 0,
                  );

                if (
                  amount < 0
                ) {
                  throw new ConflictException(
                    "Nominal anggaran tidak boleh negatif.",
                  );
                }

                total +=
                  amount;

                return manager.create(
                  BudgetItem,
                  {

                    budgetId:
                      revisionBudget.id,

                    allocationId:
                      allocation.id,

                    expenseCategoryId:
                      item.expense_category_id,

                    expenseTypeId:
                      item.expense_type_id,

                    budget_amount:
                      amount,

                    note:
                      item.note ??
                      item.description ??
                      null,
                  },
                );
              },
            );

          await manager.save(
            BudgetItem,
            items,
          );
        }

        if (
          total <= 0
        ) {
          throw new ConflictException(
            "Total anggaran revisi harus lebih besar dari 0.",
          );
        }

        revisionBudget.total_budget =
          total;

        await manager.save(Budget, revisionBudget);

        const menuRows = await manager.query(
          `SELECT id FROM core.menus
           WHERE is_active = TRUE
             AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/keuangan/anggaran'
           ORDER BY is_base_menu DESC, order_number ASC
           LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) {
          throw new ConflictException("Menu Anggaran tidak ditemukan pada konfigurasi menu.");
        }
        if (!ctx.user_id) {
          throw new ConflictException("User pengaju revisi tidak ditemukan pada context.");
        }

        const approvalContext = {
          company_id: ctx.company_id,
          menu_id: menuId,
          reference_id: revisionBudget.id,
          requester_id: ctx.user_id,
        };
        const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);

        if (approval.required) {
          if (!approval.request_id) {
            throw new ConflictException("Permintaan approval revisi anggaran belum dapat dibuat.");
          }
          return {
            ...revisionBudget,
            approval_required: true,
            approval_status: approval.status,
            approval_request_id: approval.request_id,
            approval_current_step: approval.current_step ?? null,
          };
        }

        await this.approvalEngine.processWithoutApproval(approvalContext, manager);
        const activatedRevision = await manager.findOne(Budget, {
          where: { id: revisionBudget.id, companyId: ctx.company_id },
        });

        return {
          ...activatedRevision,
          approval_required: false,
          approval_status: "approved",
          approval_request_id: null,
          approval_current_step: null,
        };
      },
    );
  }


  // ====================================================================
  // UPDATE BUDGET ITEM
  // ====================================================================

  async updateItem(
    itemId: string,
    payload: {
      expense_type_name?: string;
      budget_amount?: number;
      note?: string;
    },
    ctx: any,
  ) {

    const item =
      await this.itemRepo.findOne({
        where: {
          id:
            itemId,
        },
      });

    if (!item) {
      throw new NotFoundException(
        "Item anggaran tidak ditemukan",
      );
    }

    const budget =
      await this.budgetRepo.findOne({
        where: {

          id:
            item.budgetId,

          companyId:
            ctx.company_id,
        },
      });

    if (!budget) {
      throw new NotFoundException(
        "Anggaran tidak ditemukan",
      );
    }

    if (
      budget.status === "closed"
    ) {
      throw new ConflictException(
        "Anggaran sudah ditutup dan tidak dapat diubah.",
      );
    }

    if (
      budget.status === "revised"
    ) {
      throw new ConflictException(
        "Anggaran ini merupakan versi lama dan tidak dapat diubah.",
      );
    }

    if (
      ![
        "draft",
        "active",
      ].includes(
        budget.status,
      )
    ) {
      throw new ConflictException(
        `Anggaran dengan status ${budget.status} tidak dapat diubah.`,
      );
    }

    if (
      payload.budget_amount !==
      undefined
    ) {

      item.budget_amount =
        Number(
          payload.budget_amount,
        );

      if (
        item.budget_amount < 0
      ) {
        throw new ConflictException(
          "Nominal anggaran tidak boleh negatif.",
        );
      }
    }

    if (
      payload.expense_type_name !==
      undefined
    ) {
      item.expense_type_name =
        payload.expense_type_name;
    }

    if (
      payload.note !==
      undefined
    ) {
      item.note =
        payload.note;
    }

    await this.itemRepo.save(
      item,
    );

    const total =
      await this.itemRepo
        .createQueryBuilder(
          "bi",
        )
        .select(
          "SUM(bi.budget_amount)",
          "sum",
        )
        .where(
          "bi.budget_id = :id",
          {
            id:
              item.budgetId,
          },
        )
        .getRawOne();

    await this.budgetRepo.update(
      item.budgetId,
      {
        total_budget:
          Number(
            total?.sum || 0,
          ),
      },
    );

    return item;
  }
}
