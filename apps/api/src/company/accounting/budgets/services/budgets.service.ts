//=============================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\services\budgets.service.ts
//=============================================================================

import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";

import { Budget } from "../entities/budget.entity";
import { BudgetItem } from "../entities/budget-item.entity";
import { CreateBudgetDto } from "../dto/create-budget.dto";
import { BudgetAllocation } from "../../budget-allocations//entities/budget-allocation.entity";
import { AccountingPeriod } from "../../../../settings/system/entities/accounting-period.entity";

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepo: Repository<Budget>,

    @InjectRepository(BudgetItem)
    private readonly itemRepo: Repository<BudgetItem>,

    @InjectRepository(BudgetAllocation)
    private readonly allocationRepo: Repository<BudgetAllocation>,
  
    @InjectRepository(AccountingPeriod)
    private readonly periodRepo: Repository<AccountingPeriod>,
  ) {}

  // ============================================================
  // FIND ALL (FINAL STRUCTURE WITH ALLOCATIONS)
  // ============================================================
  async findAll(companyId: string) {

    const rows = await this.budgetRepo.query(
      `
      SELECT
        b.id,
        CASE
          WHEN b.revision_no IS NULL OR b.revision_no = 0
          THEN b.name
          ELSE
            REGEXP_REPLACE(b.name,'\\s*\\(Revisi.*\\)','') || ' (Revisi ' || b.revision_no || ')'
        END AS name,

        b.period_year,
        b.period_month,
        b.status,

        ba.id AS allocation_id,
        ba.name AS allocation_name,
        ba.company_unit_uuid,

        COALESCE(
          json_agg(
            jsonb_build_object(
              'id', bi.id,
              'budget_amount', bi.budget_amount,
              'expense_category_id', bi.expense_category_id,
              'expense_category_name', ec.name,
              'expense_type_id', bi.expense_type_id,
              'expense_type_name', et.name,
              'note', bi.note,
              'realization_total', COALESCE(br.total_realization,0)
            )
          ) FILTER (WHERE bi.id IS NOT NULL),
          '[]'
        ) AS items

      FROM finance.budgets b

      LEFT JOIN finance.budget_allocations ba
        ON ba.budget_id = b.id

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
        GROUP BY budget_item_id
      ) br
        ON br.budget_item_id = bi.id

      WHERE b.company_id = $1

      GROUP BY
        b.id,
        b.name,
        b.period_year,
        b.period_month,
        b.status,
        b.revision_no,
        ba.id,
        ba.name,
        ba.company_unit_uuid

      ORDER BY
        b.period_year DESC,
        b.period_month DESC,
        b.revision_no DESC
      `,
      [companyId],
    );

    // ==========================
    // TRANSFORM STRUCTURE
    // ==========================

    const budgets: any = {};

    for (const r of rows) {

      if (!budgets[r.id]) {
        budgets[r.id] = {
          id: r.id,
          name: r.name,
          period_year: r.period_year,
          period_month: r.period_month,
          status: r.status,
          allocations: [],
        };
      }

      budgets[r.id].allocations.push({
        id: r.allocation_id,
        name: r.allocation_name,
        company_unit_uuid: r.company_unit_uuid,
        items: typeof r.items === "string" ? JSON.parse(r.items) : r.items,
      });
    }

    return Object.values(budgets);
  }

  // ============================================================
  // FIND ONE (DETAIL ANGGARAN DENGAN ALLOCATIONS)
  // ============================================================
  async findOne(id: string, ctx: any) {

    const rows = await this.budgetRepo.query(
      `
      SELECT
        b.id,
        b.name,
        b.period_year,
        b.period_month,
        b.status,

        ba.id AS allocation_id,
        ba.name AS allocation_name,
        ba.company_unit_uuid,

        COALESCE(
          json_agg(
            jsonb_build_object(
              'id', bi.id,
              'budget_amount', bi.budget_amount,
              'expense_category_id', bi.expense_category_id,
              'expense_category_name', ec.name,
              'expense_type_id', bi.expense_type_id,
              'expense_type_name', et.name,
              'note', bi.note,
              'realization_total', COALESCE(br.total_realization,0)
            )
          ) FILTER (WHERE bi.id IS NOT NULL),
          '[]'
        ) AS items

      FROM finance.budgets b

      LEFT JOIN finance.budget_allocations ba
        ON ba.budget_id = b.id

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
        GROUP BY budget_item_id
      ) br
        ON br.budget_item_id = bi.id

      WHERE b.id = $1
        AND b.company_id = $2

      GROUP BY
        b.id,
        b.name,
        b.period_year,
        b.period_month,
        b.status,
        ba.id,
        ba.name,
        ba.company_unit_uuid

      ORDER BY ba.name
      `,
      [id, ctx.company_id],
    );

    if (!rows || rows.length === 0) {
      throw new NotFoundException("Anggaran tidak ditemukan");
    }

    const result: any = {
      id: rows[0].id,
      name: rows[0].name,
      period_year: rows[0].period_year,
      period_month: rows[0].period_month,
      status: rows[0].status,
      allocations: [],
    };

    for (const r of rows) {
      result.allocations.push({
        id: r.allocation_id,
        name: r.allocation_name,
        company_unit_uuid: r.company_unit_uuid,
        items: typeof r.items === "string" ? JSON.parse(r.items) : r.items,
      });
    }

    return result;
  }

  // ============================================================
  // GET BUDGET TEMPLATE (SALIN PERIODE)
  // ============================================================
  async getBudgetTemplate(id: string, ctx: any) {

    const rows = await this.budgetRepo.query(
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

      WHERE b.id = $1
        AND b.company_id = $2

      ORDER BY
        ba.name,
        ec.name,
        et.name
      `,
      [id, ctx.company_id],
    );

    if (!rows || rows.length === 0) {
      throw new NotFoundException("Template anggaran tidak ditemukan");
    }

    const allocations: any = {};

    for (const r of rows) {

      const key = r.allocation_name;

      if (!allocations[key]) {
        allocations[key] = {
          name: r.allocation_name,
          company_unit_uuid: r.company_unit_uuid,
          items: [],
        };
      }

      allocations[key].items.push({
        expense_category_id: r.expense_category_id,
        expense_type_id: r.expense_type_id,
        budget_amount: Number(r.budget_amount),
        description: r.note,
      });

    }

    return {
      allocations: Object.values(allocations),
    };
  }

  // ============================================================
  // CREATE (LOGIKA ACCOUNTING PERIOD TETAP UTUH)
  // ============================================================
  async create(dto: CreateBudgetDto, ctx: any) {
    const period = await this.periodRepo.findOne({
      where: {
        id: dto.accounting_period_id,
        company_id: ctx.company_id,
        status: In(["open", "prepared"]),
      },
    });

    if (!period) {
      throw new NotFoundException("Periode tidak valid");
    }

    // ============================================================
    // RULE BERDASARKAN STATUS PERIODE
    // ============================================================
    if (period.status === "prepared") {
      // hanya setup anggaran
      // tidak boleh realisasi
    }

    if (period.status === "open") {
      // anggaran aktif + realisasi diperbolehkan
    }

    // ============================================================
    // CEK DUPLIKASI ANGGARAN (PER PERIODE)
    // ============================================================
    const existing = await this.budgetRepo.findOne({
      where: {
        companyId: ctx.company_id,
        period_year: period.year,
        period_month: period.month,
      },
    });

    if (existing) {
      throw new ConflictException(
        `Anggaran untuk periode ${period.month}/${period.year} sudah tersedia. ` +
          `Silakan lakukan revisi pada anggaran yang ada.`,
      );
    }

    // ============================================================
    // HITUNG TOTAL DARI SEMUA ALLOCATION
    // ============================================================

    const total = dto.allocations.reduce(
      (sum, a) =>
        sum +
        a.items.reduce(
          (s, i) => s + i.budget_amount,
          0,
        ),
      0,
    );

    const budget = await this.budgetRepo.save({
      companyId: ctx.company_id,
      accountingPeriodId: period.id,
      period_year: period.year,
      period_month: period.month,
      name: dto.name,
      status: period.status === "prepared" ? "prepared" : "active",
      total_budget: total,
    });

    // ============================================================
    // CREATE ALLOCATIONS + ITEMS
    // ============================================================

    for (const alloc of dto.allocations) {

      const allocation = await this.allocationRepo.save({
        budget_id: budget.id,
        name: alloc.name,
        company_unit_uuid: alloc.company_unit_uuid || null,
      });

      const items = alloc.items.map((i) => ({
        budgetId: budget.id,
        allocationId: allocation.id,
        expenseCategoryId: i.expense_category_id,
        expenseTypeId: i.expense_type_id,
        budget_amount: i.budget_amount,
        note: i.description || undefined,
      }));

      await this.itemRepo.save(items);
    }

    return budget;
  }

  // ============================================================
  // REVISE BUDGET (CLONE VERSI BARU) — FINAL SAFE VERSION
  // ============================================================
  async reviseBudget(oldBudgetId: string, dto: any, ctx: any) {
    return this.budgetRepo.manager.transaction(async (manager) => {
      const oldBudget = await manager.findOne(Budget, {
        where: {
          id: oldBudgetId,
          companyId: ctx.company_id,
        },
      });

      if (!oldBudget) {
        throw new NotFoundException("Anggaran tidak ditemukan");
      }

      if (oldBudget.status === "closed") {
        throw new ConflictException("Anggaran sudah ditutup");
      }

      // 🔹 cari revisi terakhir dari root budget
      const rootId = oldBudget.parentBudgetId || oldBudget.id;

      const lastRevision = await manager
        .createQueryBuilder(Budget, "b")
        .where("(b.id = :rootId OR b.parentBudgetId = :rootId)", { rootId })
        .orderBy("b.revisionNo", "DESC")
        .getOne();

      const nextRevisionNo = lastRevision ? lastRevision.revisionNo + 1 : 1;

      // 🔹 ARCHIVE dulu budget lama (WAJIB sebelum insert baru)
      await manager.update(Budget, oldBudget.id, {
        status: "revised",
        isRevision: true,
      });

      // 🔹 buat budget revisi baru
      const newBudget = await manager.save(Budget, {
        companyId: ctx.company_id,
        accountingPeriodId: oldBudget.accountingPeriodId,
        period_year: oldBudget.period_year,
        period_month: oldBudget.period_month,
        name: `${oldBudget.name} (Revisi ${nextRevisionNo})`,
        status: "active",
        total_budget: 0,
        parentBudgetId: rootId,
        revisionNo: nextRevisionNo,
        isRevision: false, // tetap sesuai desainmu
      });

      // 🔹 simpan item baru
      const total = dto.items.reduce(
        (a: number, b: any) => a + b.budget_amount,
        0,
      );

const newItems = await manager.save(
  BudgetItem,
  dto.items.map((i: any) => ({
    budgetId: newBudget.id,
    expenseCategoryId: i.expense_category_id,
    expenseTypeId: i.expense_type_id,
    budget_amount: i.budget_amount,
    note: i.note || null,
  })),
);

// ========================
// MIGRATE REALIZATION
// ========================
for (const oldItem of dto.items) {

  const oldBudgetItem = await manager.findOne(BudgetItem,{
    where:{
      budgetId: oldBudgetId,
      expenseTypeId: oldItem.expense_type_id
    }
  });

  const newBudgetItem = newItems.find(
    (x:any)=> x.expenseTypeId === oldItem.expense_type_id
  );

  if(oldBudgetItem && newBudgetItem){
    await manager.query(
      `
      UPDATE finance.budget_realizations
      SET budget_item_id = $1
      WHERE budget_item_id = $2
      `,
      [newBudgetItem.id, oldBudgetItem.id]
    );
  }
}

      await manager.update(Budget, newBudget.id, { total_budget: total });

      return newBudget;
    });
  }

  // ============================================================
  // UPDATE BUDGET ITEM (REVISI)
  // ============================================================
  async updateItem(
    itemId: string,
    payload: {
      expense_type_name?: string;
      budget_amount?: number;
      note?: string;
    },
    ctx: any,
  ) {
    const item = await this.itemRepo.findOne({
      where: { id: itemId },
    });

    if (!item) {
      throw new NotFoundException("Item anggaran tidak ditemukan");
    }

    const budget = await this.budgetRepo.findOne({
      where: {
        id: item.budgetId,
        companyId: ctx.company_id,
      },
    });

    if (!budget) {
      throw new NotFoundException("Anggaran tidak ditemukan");
    }

    if (budget.status === "closed") {
      throw new ConflictException(
        "Anggaran sudah ditutup dan tidak dapat direvisi",
      );
    }

    if (budget.status !== "active") {
      throw new ConflictException(
        "Hanya anggaran ACTIVE yang dapat digunakan",
      );
    }

    if (payload.budget_amount !== undefined) {
      item.budget_amount = payload.budget_amount;
    }

    if (payload.expense_type_name !== undefined) {
      item.expense_type_name = payload.expense_type_name;
    }

    if (payload.note !== undefined) {
      item.note = payload.note;
    }

    await this.itemRepo.save(item);

    const total = await this.itemRepo
      .createQueryBuilder("bi")
      .select("SUM(bi.budget_amount)", "sum")
      .where("bi.budget_id = :id", { id: item.budgetId })
      .getRawOne();

    await this.budgetRepo.update(item.budgetId, {
      total_budget: Number(total?.sum || 0),
    });

    return item;
  }
}
