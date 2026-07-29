//==================================================================================
// D:\aruna\apps\api\src\company\accounting\income-records\income-records.service.ts
//==================================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class IncomeRecordsService {
  constructor(private readonly dataSource: DataSource) {}

  // ================= LIST PEMASUKAN =================
  async findAll(companyId: string) {
    return this.dataSource.query(
      `
      SELECT
        r.id,
        r.income_date,
        t.name AS type_name,
        r.description,
        r.reference_no,
        r.amount,
        a.account_name AS account_name,
        r.payment_method
      FROM finance.income_records r
      LEFT JOIN finance.income_types t
        ON t.id = r.type_id
      LEFT JOIN finance.cash_accounts a
        ON a.id = r.cash_account_id
      WHERE r.company_id = $1
      ORDER BY r.income_date DESC, r.created_at DESC
      `,
      [companyId]
    );
  }

  // ================= CREATE PEMASUKAN =================
  async create(companyId: string, body: any) {
    const {
      income_date,
      cash_account_id,
      category_id,
      type_id,
      amount,
      payment_method,
      reference_no,
      description,
    } = body;

    if (!income_date || !cash_account_id || !type_id || !amount) {
      throw new BadRequestException("Data pemasukan tidak lengkap");
    }

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // ===== Validasi akun kas =====
      const account = await queryRunner.query(
        `
        SELECT id
        FROM finance.cash_accounts
        WHERE id = $1
          AND company_id = $2
        `,
        [cash_account_id, companyId]
      );

      if (!account.length) {
        throw new BadRequestException("Akun kas tidak ditemukan");
      }

      // ===== Simpan transaksi pemasukan =====
      const result = await queryRunner.query(
        `
        INSERT INTO finance.income_records (
          company_id,
          income_date,
          cash_account_id,
          category_id,
          type_id,
          amount,
          payment_method,
          reference_no,
          description
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING id
        `,
        [
          companyId,
          income_date,
          cash_account_id,
          category_id,
          type_id,
          amount,
          payment_method || null,
          reference_no || null,
          description || null,
        ]
      );

      /* =================  POSTING FINANCE LEDGER ================= */         
      await queryRunner.query(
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
        $1,$2,$3,'INCOME',$4,$5,$6,0,'D'
      )
      `,
      [
        companyId,
        cash_account_id,
        income_date,
        result[0].id,
        description || 'Income',
        amount
      ]
      );

      await queryRunner.commitTransaction();

      return {
        success: true,
        id: result[0].id,
      };

    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;

    } finally {
      await queryRunner.release();
    }
  }

  // ================= SUMMARY DASHBOARD =================
  async getSummary(companyId: string) {

    const rows = await this.dataSource.query(
    `
    SELECT
      pm.name AS name,
      COALESCE(SUM(r.amount),0) AS total
    FROM finance.payment_methods pm
    LEFT JOIN finance.income_records r
      ON r.payment_method = pm.code
    AND r.company_id = pm.company_id
    AND DATE_TRUNC('month', r.income_date) = DATE_TRUNC('month', CURRENT_DATE)
    WHERE pm.company_id = $1
      AND pm.is_active = true
    GROUP BY pm.name
    ORDER BY pm.name
    `,
    [companyId]
    );

    const total = rows.reduce((sum: number, r: any) => {
      return sum + Number(r.total);
    }, 0);

    return {
      total,
      methods: rows,
    };
  }
}