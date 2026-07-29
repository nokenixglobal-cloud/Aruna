//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\expense-records\services\expense-records.service.ts
//=============================================================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";

import { ExpenseRecord } from "../entities/expense-record.entity";
import { AccountingPeriod } from "../../../../settings/system/entities/accounting-period.entity";
import { ExpenseCategory } from "../../accounting-setting/entities/expense-category.entity";
import { Budget } from "../../budgets/entities/budget.entity";
import { BudgetItem } from "../../budgets/entities/budget-item.entity";
import { BudgetRealization } from "../../budgets/entities/budget-realization.entity";
import { CreateExpenseRecordDto } from "../dto/create-expense.records";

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

    @InjectRepository(BudgetRealization)
    private readonly realizationRepo: Repository<BudgetRealization>,

    @InjectRepository(ExpenseCategory)
    private readonly categoryRepo: Repository<ExpenseCategory>,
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
      const budget = await manager.findOne(Budget, {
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
      const whereItem: any = {
        budgetId: budget.id,
        expenseCategoryId: dto.expense_category_id,
      };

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

      const usedAmount = Number(used.total);
      const requestAmount = Number(dto.amount);
      const limitAmount = Number(item.budget_amount);

      if (usedAmount + requestAmount > limitAmount) {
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

      cashAccountId: dto.cash_account_id ?? null,
      paymentMethodCode: dto.payment_method_code ?? null,

      amount: dto.amount,
      description: dto.description ?? null,
      referenceNo: dto.reference_no ?? null,
      date: dto.date,
    });

      const saved = await manager.save(record);

      // ================= AUTO CREATE ASSET =================
      const category = await manager.findOne(ExpenseCategory,{
        where:{ id: dto.expense_category_id }
      });

      if(category?.name?.toLowerCase().includes("aset")){

        const nilaiPerolehan = Number(dto.amount);

        await manager.query(
        `
        INSERT INTO assets.company_assets
        (
          company_id,
          nama_aset,
          kategori_id,
          status_id,
          nilai_perolehan,
          tanggal_perolehan,
          jumlah,
          created_by
        )
        VALUES
        (
          $1,
          $2,
          (
            SELECT ac.id
            FROM assets.asset_categories ac
            JOIN finance.expense_types et
              ON LOWER(et.name) = LOWER(ac.name)
            WHERE et.id = $3
            LIMIT 1
          ),
          (
            SELECT id
            FROM assets.asset_status
            WHERE name ILIKE '%milik%'
            LIMIT 1
          ),
          $4::numeric,
          $5,
          1,
          $6
        )
        `,
        [
          companyId,
          dto.description,
          dto.expense_type_id,
          nilaiPerolehan,
          dto.date,
          userId
        ]
        );
      }
      /* =================  POSTING FINANCE LEDGER ================= */      
      await manager.query(
      `
      INSERT INTO finance.cash_ledger
      (
        company_id,
        account_id,
        posting_date,
        source_type,
        source_reference,
        description,
        amount_in,
        amount_out,
        dc_flag
      )
      VALUES
      (
        $1,$2,$3,'EXPENSE',$4,$5,0,$6,'C'
      )
      `,
      [
        companyId,
        dto.cash_account_id,
        dto.date,
        saved.id,
        dto.description ?? 'Expense',
        dto.amount
      ]
      );      
      /* ================= 6. SIMPAN REALISASI ================= */
      await manager.save(BudgetRealization, {
        budgetItemId: item.id,
        expenseRecordId: saved.id,
        amount: dto.amount,
      });

      return saved;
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
  ON bi.id = (
    SELECT br.budget_item_id
    FROM finance.budget_realizations br
    WHERE br.expense_record_id = er.id
    LIMIT 1
  )

LEFT JOIN finance.budget_realizations br
  ON br.budget_item_id = bi.id

WHERE er.company_id = $1

GROUP BY
  er.id,
  er.date,
  er.reference_no,
  er.description,
  er.amount,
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

  const record = await this.recordRepo.findOne({
    where: {
      id,
      companyId
    }
  });

  if (!record) {
    throw new BadRequestException("Data pengeluaran tidak ditemukan");
  }

  await this.dataSource.transaction(async (manager) => {

    /* hapus realisasi anggaran */
    await manager.delete(BudgetRealization, {
      expenseRecordId: id
    });

    /* hapus ledger kas */
    const ledger = await manager.query(
    `
    SELECT id
    FROM finance.cash_ledger
    WHERE source_reference = $1
    AND source_type = 'EXPENSE'
    `,
    [id]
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
      WHERE id = $1
      `,
      [ledgerId]
      );
    }

    /* hapus record expense */
    await manager.delete(ExpenseRecord, {
      id
    });

  });

  return {
    success: true
  };
}  
}