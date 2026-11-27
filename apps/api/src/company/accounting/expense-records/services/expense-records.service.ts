//====================================================================================
// apps\api\src\company\accounting\expense-records\services\expense-records.service.ts
//====================================================================================

import {
  Injectable,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";

import { ExpenseRecord } from "../entities/expense-record.entity";
import { AccountingPeriod } from "../../../../settings/periode/entities/accounting-period.entity";
import { Budget } from "../../budgets/entities/budget.entity";
import { BudgetItem } from "../../budgets/entities/budget-item.entity";
import { BudgetRealization } from "../../budgets/entities/budget-realization.entity";
import { CreateExpenseRecordDto } from "../dto/create-expense.records";
import { FundRequest } from "../../fund-requests/entities/fund-request.entity";
import { ApprovalEngineService } from "../../../../core/approval-engine/approval-engine.service";
import type { ApprovalEngineOptions } from "../../../../core/approval-engine/approval-engine.types";
import { postExpenseRecord } from "../expense-record-posting";

@Injectable()
export class ExpenseRecordsService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(ExpenseRecord)
    private readonly recordRepo: Repository<ExpenseRecord>,

    @InjectRepository(AccountingPeriod)
    private readonly periodRepo: Repository<AccountingPeriod>,

    @InjectRepository(Budget)
    private readonly budgetRepo: Repository<Budget>,

    @InjectRepository(BudgetItem)
    private readonly budgetItemRepo: Repository<BudgetItem>,

    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* =========================================================
     CREATE EXPENSE
  ========================================================= */
  async create(payload: {
    companyId: string;
    userId: string;
    dto: CreateExpenseRecordDto;
  }) {
    const { companyId, userId, dto } = payload;

    return this.dataSource.transaction(async (manager) => {

      let fundRequest: any = null;
      if (dto.fund_request_id) {
        const lockedRequest = await manager.query(
          `SELECT * FROM finance.fund_requests
           WHERE id = $1::uuid AND company_id = $2::uuid
           FOR UPDATE`,
          [dto.fund_request_id, companyId],
        );
        fundRequest = lockedRequest[0] ?? null;
        if (!fundRequest) throw new BadRequestException("Permintaan dana tidak ditemukan untuk company ini.");
        if (fundRequest.status !== "approved" || fundRequest.expense_record_id) {
          throw new BadRequestException("Permintaan dana belum disetujui atau sudah direalisasikan.");
        }
        const expectedAmount = Number(fundRequest.amount) + Number(fundRequest.tax_amount ?? 0);
        if (Math.abs(Number(dto.amount) - expectedAmount) > 1) {
          throw new BadRequestException("Nominal pengeluaran harus sama dengan total permintaan dana yang disetujui.");
        }
        if (dto.budget_item_id && dto.budget_item_id !== fundRequest.budget_item_id) {
          throw new BadRequestException("Item anggaran tidak sesuai dengan permintaan dana.");
        }
        const categoryRow = await manager.query(
          `SELECT expense_category_id, expense_type_id FROM finance.budget_items WHERE id = $1::uuid`,
          [fundRequest.budget_item_id],
        );
        if (categoryRow[0]?.expense_category_id !== dto.expense_category_id ||
            (categoryRow[0]?.expense_type_id && categoryRow[0].expense_type_id !== dto.expense_type_id)) {
          throw new BadRequestException("Kategori atau jenis pengeluaran tidak sesuai dengan permintaan dana.");
        }
      }

      /* ================= 1. PERIODE AKUNTANSI OPEN ================= */
      const period = await manager.findOne(AccountingPeriod, {
        where: {
          company_id: companyId,
          status: "open",
        },
      });

      if (!period) {
        throw new BadRequestException(
          "Periode akuntansi sudah ditutup",
        );
      }

      /* ================= 2. ANGGARAN AKTIF ================= */
      const budget = fundRequest
        ? await manager.findOne(Budget, { where: { id: fundRequest.budget_id, companyId } })
        : await manager.findOne(Budget, {
        where: {
          companyId: companyId,
          period_year: period.year,
          period_month: period.month,
          status: "active",
        },
      });

      if (!budget) {
        throw new BadRequestException(
          "Anggaran bulan ini belum tersedia",
        );
      }

      /* ================= 3. ITEM ANGGARAN ================= */
      const whereItem: any = fundRequest
        ? { id: fundRequest.budget_item_id, budgetId: budget.id }
        : { budgetId: budget.id, expenseCategoryId: dto.expense_category_id };

      if (dto.expense_type_id) {
        whereItem.expenseTypeId = dto.expense_type_id;
      }

      const item = await manager.findOne(BudgetItem, {
        where: whereItem,
      });

      if (!item) {
        throw new BadRequestException(
          "Anggaran kategori tidak tersedia",
        );
      }

      /* ================= 4. CEK SISA ANGGARAN ================= */
      const used = await manager
        .createQueryBuilder(BudgetRealization, "r")
        .select("COALESCE(SUM(r.amount),0)", "total")
        .where("r.budget_item_id = :id", { id: item.id })
        .getRawOne();

      const requestAmount = Number(dto.amount);
      const limitAmount = Number(item.budget_amount);
      const usedAmount = Number(used.total);
      const committedRows = await manager.query(
        `SELECT
           COALESCE((SELECT SUM(amount + COALESCE(tax_amount, 0))
                     FROM finance.fund_requests
                     WHERE company_id = $1::uuid AND budget_item_id = $2::uuid
                       AND status IN ('pending', 'approved')
                       AND ($3::uuid IS NULL OR id <> $3::uuid)), 0)
           + COALESCE((SELECT SUM(amount)
                       FROM finance.expense_records
                       WHERE company_id = $1::uuid AND budget_item_id = $2::uuid
                         AND approval_status = 'pending'), 0) AS total`,
        [companyId, item.id, fundRequest?.id ?? null],
      );
      const committedAmount = Number(committedRows[0]?.total ?? 0);

      if (usedAmount + committedAmount + requestAmount > limitAmount) {
        throw new BadRequestException(
          "Anggaran tidak mencukupi",
        );
      }

      /* ================= 5. SIMPAN EXPENSE ================= */
    const record = manager.create(ExpenseRecord, {
      companyId,
      userId,

      expenseCategoryId: dto.expense_category_id,
      expenseTypeId: dto.expense_type_id ?? null,
      budgetItemId: item.id,
      approvalStatus: "pending",

      cashAccountId: dto.cash_account_id ?? null,
      paymentMethodCode: dto.payment_method_code ?? null,

      amount: dto.amount,
      description: dto.description ?? null,
      referenceNo: dto.reference_no ?? null,
      date: dto.date,
    });

      const saved = await manager.save(record);
      if (fundRequest) {
        await postExpenseRecord(manager, {
          company_id: companyId,
          user_id: userId,
          expense_id: saved.id,
          budget_item_id: item.id,
          expense_category_id: dto.expense_category_id,
          expense_type_id: dto.expense_type_id,
          cash_account_id: dto.cash_account_id,
          amount: dto.amount,
          description: dto.description,
          date: dto.date,
        });
        await manager.update(FundRequest, fundRequest.id, {
          status: "paid",
          expenseRecordId: saved.id,
        });
        return { ...saved, approval_required: false, approval_status: "approved" };
      }

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/keuangan/pengeluaran'
         ORDER BY is_base_menu DESC, order_number ASC
         LIMIT 1`,
      );
      const menuId = menuRows[0]?.id;
      if (!menuId) throw new ConflictException("Menu Pengeluaran tidak ditemukan pada konfigurasi menu.");

      const approvalContext = {
        company_id: companyId,
        menu_id: String(menuId),
        reference_id: saved.id,
        requester_id: userId,
      };
      const configuration = await this.approvalEngine.getConfiguration(companyId, String(menuId));
      let workflowOverride: ApprovalEngineOptions | undefined;
      if (configuration.support_approval && configuration.need_approval) {
        const eligibleRoles = await manager.query(
          `SELECT la.role_id, la.nominal
           FROM finance.limit_approvals la
           INNER JOIN core.company_roles role
             ON role.id = la.role_id AND role.company_id = la.company_id
           WHERE la.company_id = $1::uuid
             AND la.is_active = TRUE
             AND role.is_active = TRUE
             AND la.nominal >= $2::numeric
           ORDER BY la.nominal ASC, role.name ASC, la.created_at ASC
           LIMIT 1`,
          [companyId, Number(dto.amount)],
        );
        const approverRoleId = eligibleRoles[0]?.role_id;
        if (!approverRoleId) {
          throw new BadRequestException(
            "Belum ada jabatan aktif dengan batas Limit Approval yang mencukupi untuk nominal Pengeluaran ini.",
          );
        }
        workflowOverride = {
          workflow_steps: [{
            company_id: companyId,
            menu_id: String(menuId),
            company_role_id: String(approverRoleId),
            step_order: 1,
          }],
        };
      }

      const approval = await this.approvalEngine.startApproval(approvalContext, workflowOverride, manager);

      if (approval.required) {
        return {
          ...saved,
          approval_required: true,
          approval_status: "pending",
          approval_request_id: approval.request_id,
          approval_current_step: approval.current_step ?? null,
        };
      }

      await this.approvalEngine.processWithoutApproval(approvalContext, manager);
      const processed = await manager.findOne(ExpenseRecord, { where: { id: saved.id, companyId } });
      return { ...processed, approval_required: false, approval_status: "approved" };
    });
  }

  /* =========================================================
     LIST EXPENSE
  ========================================================= */
  async findAll(companyId: string) {

const rows = await this.dataSource.query(
`
SELECT
  er.id,
  er.date,
  er.reference_no,
  er.description,
  er.amount,
  er.approval_status,

  ca.account_name as cash_account_name,
  pm.name as payment_method_name,
  et.name as expense_type_name,

  bi.budget_amount,
  COALESCE(SUM(br.amount),0) as realization_total,
  (bi.budget_amount - COALESCE(SUM(br.amount),0)) as remaining_budget

FROM finance.expense_records er

LEFT JOIN finance.cash_accounts ca
  ON ca.id = er.cash_account_id

LEFT JOIN finance.payment_methods pm
  ON pm.code = er.payment_method_code
  AND pm.company_id = er.company_id

LEFT JOIN finance.expense_types et
  ON et.id = er.expense_type_id

LEFT JOIN finance.budget_items bi
  ON bi.id = COALESCE(
    er.budget_item_id,
    (SELECT br.budget_item_id FROM finance.budget_realizations br WHERE br.expense_record_id = er.id LIMIT 1)
  )

LEFT JOIN finance.budget_realizations br
  ON br.expense_record_id = er.id

WHERE er.company_id = $1

GROUP BY
  er.id,
  er.date,
  er.reference_no,
  er.description,
  er.amount,
  er.approval_status,
  ca.account_name,
  pm.name,
  et.name,
  bi.budget_amount

ORDER BY er.date DESC
`,
[companyId]
);

    return rows;
  }

  /* =========================================================
     SUMMARY DASHBOARD
  ========================================================= */
  async getSummary(companyId: string) {

    const totalRows = await this.dataSource.query(
      `
      SELECT
        COALESCE(SUM(amount),0) AS total
      FROM finance.expense_records
      WHERE company_id = $1
        AND approval_status = 'approved'
        AND DATE_TRUNC('month', date) = DATE_TRUNC('month', CURRENT_DATE)
      `,
      [companyId]
    );

const categoryRows = await this.dataSource.query(
`
SELECT
  ec.name,
  COALESCE(SUM(er.amount),0) AS total
FROM finance.expense_records er

LEFT JOIN finance.expense_categories ec
  ON ec.id = er.expense_category_id

WHERE er.company_id = $1
  AND er.approval_status = 'approved'
  AND DATE_TRUNC('month', er.date) = DATE_TRUNC('month', CURRENT_DATE)

GROUP BY ec.name
ORDER BY ec.name
`,
[companyId]
);

    return {
      total: Number(totalRows[0]?.total || 0),
      categories: categoryRows.map((r:any)=>({
        name: r.name,
        total: Number(r.total)
      }))
    };
  }

/* =========================================================
   DELETE EXPENSE
========================================================= */
async remove(companyId: string, id: string) {
  await this.dataSource.transaction(async (manager) => {
    const records = await manager.query(
      `SELECT id, approval_status
       FROM finance.expense_records
       WHERE id = $1::uuid AND company_id = $2::uuid
       FOR UPDATE`,
      [id, companyId],
    );

    if (!records.length) {
      throw new BadRequestException("Data pengeluaran tidak ditemukan");
    }

    if (records[0].approval_status !== "approved") {
      throw new BadRequestException("Pengeluaran yang belum disetujui tidak dapat dihapus. Riwayat approval tetap disimpan.");
    }

    // Pengeluaran dari permintaan dana yang dihapus dikembalikan
    // menjadi disetujui agar dapat dibayar kembali.
    await manager.query(
      `UPDATE finance.fund_requests
       SET status = 'approved', expense_record_id = NULL
       WHERE company_id = $1::uuid
         AND expense_record_id = $2::uuid
         AND status = 'paid'`,
      [companyId, id],
    );

    /* hapus realisasi anggaran */
    await manager.delete(BudgetRealization, {
      expenseRecordId: id
    });

    /* hapus ledger kas */
    const ledger = await manager.query(
    `
    SELECT id
    FROM finance.cash_ledger
    WHERE company_id = $1::uuid
    AND source_reference = $2::uuid
    AND source_type = 'EXPENSE'
    FOR UPDATE
    `,
    [companyId, id]
    );

    if (ledger.length > 0) {

      const ledgerId = ledger[0].id;

      // hapus receipts dulu
      await manager.query(
      `
      DELETE FROM finance.cash_receipts
      WHERE ledger_id = $1
      `,
      [ledgerId]
      );

      // baru hapus ledger
      await manager.query(
      `
      DELETE FROM finance.cash_ledger
      WHERE id = $1::uuid AND company_id = $2::uuid
      `,
      [ledgerId, companyId]
      );
    }

    /* hapus record expense */
    await manager.delete(ExpenseRecord, { id, companyId });

  });

  return {
    success: true
  };
}  
}
