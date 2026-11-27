import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ReceivablesService {
  constructor(private readonly dataSource: DataSource) {}

  private isDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  async findAll(companyId: string, status?: string) {
    const rows = await this.dataSource.query(
      `
      SELECT * FROM (
        SELECT
          'sales:' || t.id::text AS id,
          t.id AS source_id,
          'OPERATIONAL'::text AS origin,
          COALESCE(NULLIF(o.customer_name, ''), 'Pelanggan') AS customer_name,
          COALESCE(NULLIF(o.order_number, ''), t.invoice_number) AS reference_no,
          'Penjualan Unit'::text AS source_label,
          t.created_at::date AS transaction_date,
          NULL::date AS due_date,
          COALESCE(t.grand_total, p.amount + p.remaining_amount, p.amount)::numeric AS amount,
          COALESCE(p.paid_amount, 0)::numeric AS amount_paid,
          GREATEST(COALESCE(p.remaining_amount, 0), 0)::numeric AS outstanding_amount,
          CASE WHEN p.remaining_amount <= 0 THEN 'PAID' ELSE 'OPEN' END::text AS status,
          COALESCE(u.unit_name, 'Unit usaha') AS unit_name,
          NULL::text AS description
        FROM sales.payments p
        INNER JOIN sales.transactions t ON t.id = p.transaction_id
        LEFT JOIN sales.orders o ON o.id = t.order_id
        LEFT JOIN companies.company_units u ON u.unit_uuid = t.unit_uuid
        WHERE p.tenant_id IS NULL
          AND t.tenant_id IS NULL
          AND t.unit_uuid IN (
            SELECT cu.unit_uuid FROM companies.company_units cu WHERE cu.company_id = $1
          )
          AND t.status = 'paid'
          AND COALESCE(t.is_refund, false) = false
          AND COALESCE(p.remaining_amount, 0) > 0

        UNION ALL

        SELECT
          r.id::text AS id,
          r.id AS source_id,
          'MANUAL'::text AS origin,
          r.customer_name,
          r.reference_no,
          r.source_label,
          r.transaction_date,
          r.due_date,
          r.amount::numeric,
          r.amount_paid::numeric,
          GREATEST(r.amount - r.amount_paid, 0)::numeric AS outstanding_amount,
          CASE
            WHEN r.amount - r.amount_paid <= 0 THEN 'PAID'
            WHEN r.due_date IS NOT NULL AND r.due_date < CURRENT_DATE THEN 'OVERDUE'
            ELSE 'OPEN'
          END::text AS status,
          NULL::text AS unit_name,
          r.description
        FROM finance.manual_receivables r
        WHERE r.company_id = $1
      ) receivables
      WHERE ($2::text IS NULL OR receivables.status = $2)
      ORDER BY transaction_date DESC, reference_no NULLS LAST, id
      `,
      [companyId, status?.trim().toUpperCase() || null],
    );

    return rows.map((row: any) => ({
      ...row,
      amount: Number(row.amount ?? 0),
      amount_paid: Number(row.amount_paid ?? 0),
      outstanding_amount: Number(row.outstanding_amount ?? 0),
    }));
  }

  async createManual(companyId: string, userId: string | undefined, body: Record<string, unknown>) {
    const customerName = String(body.customer_name ?? '').trim();
    const sourceLabel = String(body.source_label ?? 'Piutang Manual').trim() || 'Piutang Manual';
    const transactionDate = String(body.transaction_date ?? '').trim();
    const dueDate = String(body.due_date ?? '').trim() || null;
    const amount = Number(body.amount);
    if (!customerName || !this.isDate(transactionDate) || (dueDate && !this.isDate(dueDate)) || (dueDate && dueDate < transactionDate) || !Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Pelanggan, tanggal transaksi, dan nominal piutang yang valid wajib diisi.');
    }

    const rows = await this.dataSource.query(
      `INSERT INTO finance.manual_receivables
        (company_id, customer_name, source_label, reference_no, transaction_date, due_date, amount, description, created_by)
       VALUES ($1, $2, $3, NULLIF($4, ''), $5::date, $6::date, $7, NULLIF($8, ''), $9)
       RETURNING id`,
      [companyId, customerName, sourceLabel, String(body.reference_no ?? '').trim(), transactionDate, dueDate, amount, String(body.description ?? '').trim(), userId ?? null],
    );
    return { success: true, id: rows[0].id };
  }

  async getManualPaymentHistory(companyId: string, receivableId: string) {
    const receivables = await this.dataSource.query(
      `SELECT id FROM finance.manual_receivables WHERE id = $1::uuid AND company_id = $2::uuid`,
      [receivableId, companyId],
    );
    if (!receivables.length) throw new NotFoundException('Piutang manual tidak ditemukan.');

    return this.dataSource.query(
      `SELECT p.id, p.payment_date, p.amount, p.reference_no, p.description,
              a.id AS cash_account_id, a.account_code, a.account_name,
              a.bank_name, a.account_number
       FROM finance.manual_receivable_payments p
       LEFT JOIN finance.cash_accounts a
         ON a.id = p.cash_account_id
        AND a.company_id = p.company_id
        AND a.tenant_id IS NULL
       WHERE p.company_id = $1::uuid AND p.receivable_id = $2::uuid
       ORDER BY p.payment_date DESC, p.created_at DESC`,
      [companyId, receivableId],
    );
  }

  async recordManualPayment(companyId: string, userId: string | undefined, receivableId: string, body: Record<string, unknown>) {
    const amount = Number(body.amount);
    const cashAccountId = String(body.cash_account_id ?? '').trim();
    const paymentDate = String(body.payment_date ?? '').trim();
    if (!Number.isFinite(amount) || amount <= 0 || !cashAccountId || !this.isDate(paymentDate)) {
      throw new BadRequestException('Akun kas, tanggal pembayaran, dan nominal pembayaran yang valid wajib diisi.');
    }

    return this.dataSource.transaction(async (manager) => {
      const receivables = await manager.query(
        `SELECT id, amount, amount_paid FROM finance.manual_receivables WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [receivableId, companyId],
      );
      if (!receivables.length) throw new NotFoundException('Piutang manual tidak ditemukan.');
      const outstanding = Number(receivables[0].amount) - Number(receivables[0].amount_paid);
      if (amount > outstanding) throw new BadRequestException('Nominal pembayaran melebihi sisa piutang.');

      const accounts = await manager.query(
        `SELECT id FROM finance.cash_accounts WHERE id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL AND is_active = true`,
        [cashAccountId, companyId],
      );
      if (!accounts.length) throw new BadRequestException('Akun kas/bank aktif tidak ditemukan.');

      const payments = await manager.query(
        `INSERT INTO finance.manual_receivable_payments
          (company_id, receivable_id, cash_account_id, payment_date, amount, reference_no, description, created_by)
         VALUES ($1, $2, $3, $4::date, $5, NULLIF($6, ''), NULLIF($7, ''), $8)
         RETURNING id`,
        [companyId, receivableId, cashAccountId, paymentDate, amount, String(body.reference_no ?? '').trim(), String(body.description ?? '').trim(), userId ?? null],
      );
      await manager.query(
        `UPDATE finance.manual_receivables SET amount_paid = amount_paid + $3, updated_at = NOW() WHERE id = $1 AND company_id = $2`,
        [receivableId, companyId, amount],
      );
      await manager.query(
        `INSERT INTO finance.cash_ledger
          (company_id, account_id, posting_date, source_type, source_reference, description, amount_in, amount_out, dc_flag)
         VALUES ($1, $2, $3::date, 'RECEIVABLE_PAYMENT', $4, $5, $6, 0, 'D')`,
        [companyId, cashAccountId, paymentDate, payments[0].id, `Pelunasan piutang: ${String(body.description ?? 'Penerimaan piutang').trim()}`, amount],
      );
      return { success: true, payment_id: payments[0].id, outstanding_amount: outstanding - amount };
    });
  }
}
