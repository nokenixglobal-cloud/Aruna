//==========================================================================
// apps/api/src/company/accounting/income-records/income-records.service.ts
//==========================================================================

import { BadRequestException, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class IncomeRecordsService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * One read model for company cash inflows:
   * - INCOME records entered manually by the company.
   * - SALE ledger entries posted by company unit sales.
   * - RECEIVABLE_PAYMENT ledger entries posted when a receivable is paid.
   *
   * Operational rows are read from the ledger only. They are never inserted
   * into income_records here, so the existing cash posting is not duplicated.
   */
  private unifiedIncomeCte() {
    return `
      WITH unified_income AS (
        SELECT
          ('manual:' || r.id::text) AS id,
          r.id::text AS source_id,
          r.income_date::date AS income_date,
          COALESCE(t.name, 'Pemasukan Manual')::text AS type_name,
          COALESCE(c.name, 'Pemasukan Nonoperasional')::text AS category_name,
          r.description::text AS description,
          r.reference_no::text AS reference_no,
          r.amount::numeric AS amount,
          a.account_name::text AS account_name,
          r.payment_method::text AS payment_method,
          'MANUAL'::text AS source_kind,
          'Pemasukan Manual'::text AS source_label,
          NULL::uuid AS company_unit_id,
          'Kantor Pusat'::text AS company_unit_name,
          'INCOME'::text AS source_type,
          r.created_at AS created_at
        FROM finance.income_records r
        LEFT JOIN finance.income_types t
          ON t.id = r.type_id
         AND t.company_id = r.company_id
        LEFT JOIN finance.income_categories c
          ON c.id = r.category_id
         AND c.company_id = r.company_id
        LEFT JOIN finance.cash_accounts a
          ON a.id = r.cash_account_id
        WHERE r.company_id = $1

        UNION ALL

        SELECT
          ('sale:' || l.id::text) AS id,
          l.transaction_id::text AS source_id,
          l.posting_date::date AS income_date,
          'Penjualan Unit'::text AS type_name,
          'Pemasukan Operasional'::text AS category_name,
          l.description::text AS description,
          COALESCE(l.source_reference, st.invoice_number)::text AS reference_no,
          l.amount_in::numeric AS amount,
          a.account_name::text AS account_name,
          st.payment_channel::text AS payment_method,
          'OPERATIONAL'::text AS source_kind,
          'Penjualan'::text AS source_label,
          u.unit_uuid AS company_unit_id,
          u.unit_name::text AS company_unit_name,
          l.source_type::text AS source_type,
          l.created_at AS created_at
        FROM finance.cash_ledger l
        INNER JOIN finance.cash_accounts a
          ON a.id = l.account_id
        INNER JOIN sales.transactions st
          ON st.id = l.transaction_id
         AND st.unit_uuid IS NOT NULL
        INNER JOIN companies.company_units u
          ON u.unit_uuid = st.unit_uuid
         AND u.company_id = $1
        WHERE l.company_id = $1
          AND l.tenant_id IS NULL
          AND l.source_type = 'SALE'
          AND l.amount_in > 0

        UNION ALL

        SELECT
          ('receivable:' || l.id::text) AS id,
          p.receivable_id::text AS source_id,
          l.posting_date::date AS income_date,
          'Penerimaan Piutang'::text AS type_name,
          'Pelunasan Piutang'::text AS category_name,
          l.description::text AS description,
          p.reference_no::text AS reference_no,
          l.amount_in::numeric AS amount,
          a.account_name::text AS account_name,
          NULL::text AS payment_method,
          'RECEIVABLE'::text AS source_kind,
          'Pelunasan Piutang'::text AS source_label,
          NULL::uuid AS company_unit_id,
          'Kantor Pusat'::text AS company_unit_name,
          l.source_type::text AS source_type,
          l.created_at AS created_at
        FROM finance.cash_ledger l
        INNER JOIN finance.cash_accounts a
          ON a.id = l.account_id
        INNER JOIN finance.manual_receivable_payments p
          ON p.id::text = l.source_reference::text
         AND p.company_id = $1
        WHERE l.company_id = $1
          AND l.tenant_id IS NULL
          AND l.source_type = 'RECEIVABLE_PAYMENT'
          AND l.amount_in > 0
      )
    `;
  }

  async findAll(companyId: string) {
    return this.dataSource.query(
      `${this.unifiedIncomeCte()}
       SELECT *
       FROM unified_income
       ORDER BY income_date DESC, created_at DESC`,
      [companyId],
    );
  }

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

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new BadRequestException("Nominal pemasukan harus lebih besar dari 0");
    }

    return this.dataSource.transaction(async (manager) => {
      const accounts = await manager.query(
        `SELECT id
         FROM finance.cash_accounts
         WHERE id = $1
           AND company_id = $2
           AND tenant_id IS NULL
           AND is_active = true`,
        [cash_account_id, companyId],
      );

      if (!accounts.length) {
        throw new BadRequestException("Akun kas/rekening aktif tidak ditemukan");
      }

      const types = await manager.query(
        `SELECT id, category_id
         FROM finance.income_types
         WHERE id = $1
           AND company_id = $2
           AND is_active = true`,
        [type_id, companyId],
      );

      if (!types.length || (category_id && types[0].category_id !== category_id)) {
        throw new BadRequestException("Jenis pemasukan tidak sesuai dengan kategori company");
      }

      const reference = String(reference_no ?? "").trim();
      if (reference) {
        const existingSale = await manager.query(
          `SELECT id
           FROM finance.cash_ledger
           WHERE company_id = $1
             AND source_type = 'SALE'
             AND source_reference = $2
           LIMIT 1`,
          [companyId, reference],
        );
        if (existingSale.length) {
          throw new BadRequestException("Referensi ini sudah tercatat sebagai penerimaan penjualan unit. Jangan catat ulang sebagai pemasukan manual.");
        }
      }

      const result = await manager.query(
        `INSERT INTO finance.income_records (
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
         RETURNING id`,
        [
          companyId,
          income_date,
          cash_account_id,
          category_id || types[0].category_id,
          type_id,
          numericAmount,
          payment_method || null,
          reference_no || null,
          description || null,
        ],
      );

      await manager.query(
        `INSERT INTO finance.cash_ledger (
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
         VALUES ($1,$2,$3,'INCOME',$4,$5,$6,0,'D')`,
        [
          companyId,
          cash_account_id,
          income_date,
          result[0].id,
          description || "Pemasukan manual",
          numericAmount,
        ],
      );

      return { success: true, id: result[0].id };
    });
  }

  async getSummary(companyId: string) {
    const monthFilter = `
      income_date >= DATE_TRUNC('month', CURRENT_DATE)::date
      AND income_date < (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month')::date
    `;
    const cte = this.unifiedIncomeCte();

    const [totals, methods, sources] = await Promise.all([
      this.dataSource.query(
        `${cte}
         SELECT
           COUNT(*)::int AS transaction_count,
           COALESCE(SUM(amount), 0)::numeric AS total,
           COALESCE(AVG(amount), 0)::numeric AS average,
           COALESCE(SUM(amount) FILTER (WHERE source_kind = 'MANUAL'), 0)::numeric AS manual_total,
           COALESCE(SUM(amount) FILTER (WHERE source_kind = 'OPERATIONAL'), 0)::numeric AS operational_total,
           COALESCE(SUM(amount) FILTER (WHERE source_kind = 'RECEIVABLE'), 0)::numeric AS receivable_total
         FROM unified_income
         WHERE ${monthFilter}`,
        [companyId],
      ),
      this.dataSource.query(
        `${cte}
         SELECT COALESCE(NULLIF(payment_method, ''), 'Tidak dicatat') AS name,
                COALESCE(SUM(amount), 0)::numeric AS total
         FROM unified_income
         WHERE ${monthFilter}
         GROUP BY COALESCE(NULLIF(payment_method, ''), 'Tidak dicatat')
         ORDER BY name`,
        [companyId],
      ),
      this.dataSource.query(
        `${cte}
         SELECT source_kind, source_label,
                COUNT(*)::int AS transaction_count,
                COALESCE(SUM(amount), 0)::numeric AS total
         FROM unified_income
         WHERE ${monthFilter}
         GROUP BY source_kind, source_label
         ORDER BY source_kind, source_label`,
        [companyId],
      ),
    ]);

    const row = totals[0] ?? {};
    return {
      total: Number(row.total ?? 0),
      transaction_count: Number(row.transaction_count ?? 0),
      average: Number(row.average ?? 0),
      manual_total: Number(row.manual_total ?? 0),
      operational_total: Number(row.operational_total ?? 0),
      receivable_total: Number(row.receivable_total ?? 0),
      methods: methods.map((item: any) => ({ ...item, total: Number(item.total ?? 0) })),
      sources: sources.map((item: any) => ({ ...item, total: Number(item.total ?? 0) })),
    };
  }
}
