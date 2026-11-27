import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class TaxObligationsService {
  constructor(private readonly dataSource: DataSource) {}

  private isDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  /**
   * Read-only source data: tax amounts recorded on sales orders owned by
   * company units. These amounts are source indicators, not a final tax
   * return calculation or a payable balance.
   */
  async findOperationalSalesTax(companyId: string) {
    const rows = await this.dataSource.query(
      `SELECT
         o.id AS source_id,
         o.order_number,
         o.order_date::date AS transaction_date,
         o.status AS order_status,
         o.payment_status,
         o.customer_name,
         o.total_amount::numeric AS transaction_amount,
         o.tax_amount::numeric AS tax_amount,
         u.unit_uuid,
         u.unit_name
       FROM inventory.orders o
       INNER JOIN companies.company_units u ON u.unit_uuid = o.unit_uuid
       WHERE u.company_id = $1::uuid
         AND o.tenant_id IS NULL
         AND o.unit_uuid IS NOT NULL
         AND COALESCE(o.tax_amount, 0) > 0
         AND LOWER(COALESCE(o.status, '')) NOT IN ('draft', 'cancel', 'cancelled', 'canceled', 'void', 'rejected')
       ORDER BY o.order_date DESC, o.order_number DESC, o.id DESC`,
      [companyId],
    );

    return rows.map((row: any) => ({
      ...row,
      transaction_amount: Number(row.transaction_amount ?? 0),
      tax_amount: Number(row.tax_amount ?? 0),
    }));
  }

  async paymentHistory(companyId: string, obligationId: string) {
    const obligations = await this.dataSource.query(
      `SELECT id FROM finance.tax_obligations WHERE id = $1::uuid AND company_id = $2::uuid`,
      [obligationId, companyId],
    );
    if (!obligations.length) throw new NotFoundException('Kewajiban pajak tidak ditemukan.');

    return this.dataSource.query(
      `SELECT p.id, p.payment_date, p.amount, p.reference_no, p.description,
              a.account_code, a.account_name, a.bank_name, a.account_number
       FROM finance.tax_obligation_payments p
       LEFT JOIN finance.cash_accounts a
         ON a.id = p.cash_account_id
        AND a.company_id = p.company_id
        AND a.tenant_id IS NULL
       WHERE p.company_id = $1::uuid AND p.tax_obligation_id = $2::uuid
       ORDER BY p.payment_date DESC, p.created_at DESC`,
      [companyId, obligationId],
    );
  }

  async findAll(companyId: string) {
    const rows = await this.dataSource.query(
      `SELECT
         o.id, o.company_id, o.tax_type_id,
         to_char(o.period_start, 'YYYY-MM') AS period,
         o.due_date, o.reference_no, o.tax_base, o.amount, o.amount_paid,
         GREATEST(o.amount - o.amount_paid, 0)::numeric AS outstanding_amount,
         o.source_type, o.description, o.created_at,
         tt.code AS tax_code, tt.category AS tax_category, tt.type AS tax_type,
         tt.name AS tax_name, tt.rate AS tax_rate, tt.is_active AS tax_type_active,
         CASE
           WHEN o.amount - o.amount_paid <= 0 THEN 'PAID'
           WHEN o.due_date IS NOT NULL AND o.due_date < CURRENT_DATE THEN 'OVERDUE'
           ELSE 'OPEN'
         END AS status
       FROM finance.tax_obligations o
       INNER JOIN finance.tax_types tt ON tt.id = o.tax_type_id AND tt.company_id = o.company_id
       WHERE o.company_id = $1
       ORDER BY o.period_start DESC, o.due_date NULLS LAST, o.created_at DESC`,
      [companyId],
    );
    return rows.map((row: any) => ({ ...row, tax_base: Number(row.tax_base ?? 0), amount: Number(row.amount ?? 0), amount_paid: Number(row.amount_paid ?? 0), outstanding_amount: Number(row.outstanding_amount ?? 0), tax_rate: Number(row.tax_rate ?? 0) }));
  }

  async create(companyId: string, userId: string | undefined, body: Record<string, unknown>) {
    const taxTypeId = String(body.tax_type_id ?? '').trim();
    const period = String(body.period ?? '').trim();
    const dueDate = String(body.due_date ?? '').trim() || null;
    const amount = Number(body.amount);
    const taxBase = Number(body.tax_base ?? 0);
    if (!taxTypeId || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period) || (dueDate && !this.isDate(dueDate)) || !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(taxBase) || taxBase < 0) {
      throw new BadRequestException('Jenis pajak, masa pajak, dan nominal kewajiban yang valid wajib diisi.');
    }
    const taxTypes = await this.dataSource.query(
      `SELECT id FROM finance.tax_types WHERE id = $1 AND company_id = $2 AND is_active = true`,
      [taxTypeId, companyId],
    );
    if (!taxTypes.length) throw new BadRequestException('Jenis pajak tidak ditemukan atau sudah nonaktif.');

    const [year, month] = period.split('-').map(Number);
    const rows = await this.dataSource.query(
      `INSERT INTO finance.tax_obligations
        (company_id, tax_type_id, period_start, due_date, reference_no, tax_base, amount, source_type, description, created_by)
       VALUES ($1, $2, make_date($3, $4, 1), $5::date, NULLIF($6, ''), $7, $8, 'MANUAL', NULLIF($9, ''), $10)
       RETURNING id`,
      [companyId, taxTypeId, year, month, dueDate, String(body.reference_no ?? '').trim(), taxBase, amount, String(body.description ?? '').trim(), userId ?? null],
    );
    return { success: true, id: rows[0].id };
  }

  async recordPayment(companyId: string, userId: string | undefined, obligationId: string, body: Record<string, unknown>) {
    const amount = Number(body.amount);
    const cashAccountId = String(body.cash_account_id ?? '').trim();
    const paymentDate = String(body.payment_date ?? '').trim();
    if (!Number.isFinite(amount) || amount <= 0 || !cashAccountId || !this.isDate(paymentDate)) {
      throw new BadRequestException('Akun kas, tanggal pembayaran, dan nominal pembayaran yang valid wajib diisi.');
    }
    return this.dataSource.transaction(async (manager) => {
      const obligations = await manager.query(
        `SELECT id, amount, amount_paid FROM finance.tax_obligations WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [obligationId, companyId],
      );
      if (!obligations.length) throw new NotFoundException('Kewajiban pajak tidak ditemukan.');
      const outstanding = Number(obligations[0].amount) - Number(obligations[0].amount_paid);
      if (amount > outstanding) throw new BadRequestException('Nominal pembayaran melebihi sisa kewajiban pajak.');
      const accounts = await manager.query(`SELECT id FROM finance.cash_accounts WHERE id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL AND is_active = true`, [cashAccountId, companyId]);
      if (!accounts.length) throw new BadRequestException('Akun kas/bank aktif tidak ditemukan.');
      const payments = await manager.query(
        `INSERT INTO finance.tax_obligation_payments
          (company_id, tax_obligation_id, cash_account_id, payment_date, amount, reference_no, description, created_by)
         VALUES ($1, $2, $3, $4::date, $5, NULLIF($6, ''), NULLIF($7, ''), $8)
         RETURNING id`,
        [companyId, obligationId, cashAccountId, paymentDate, amount, String(body.reference_no ?? '').trim(), String(body.description ?? '').trim(), userId ?? null],
      );
      await manager.query(`UPDATE finance.tax_obligations SET amount_paid = amount_paid + $3, updated_at = NOW() WHERE id = $1 AND company_id = $2`, [obligationId, companyId, amount]);
      await manager.query(
        `INSERT INTO finance.cash_ledger (company_id, account_id, posting_date, source_type, source_reference, description, amount_in, amount_out, dc_flag)
         VALUES ($1, $2, $3::date, 'TAX_PAYMENT', $4, $5, 0, $6, 'C')`,
        [companyId, cashAccountId, paymentDate, payments[0].id, `Pembayaran pajak: ${String(body.description ?? 'Kewajiban pajak').trim()}`, amount],
      );
      return { success: true, payment_id: payments[0].id, outstanding_amount: outstanding - amount };
    });
  }
}
