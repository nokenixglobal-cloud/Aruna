import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";

type TaxFilter = { period?: string; status?: string; search?: string };

@Injectable()
export class SystemTaxObligationsAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async list(filter: TaxFilter = {}) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filter.period) {
      const match = filter.period.match(/^(\d{4})-(\d{2})$/);
      if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
        throw new BadRequestException("Masa pajak harus menggunakan format bulan yang valid.");
      }
      params.push(`${filter.period}-01`);
      clauses.push(`o.period_start = $${params.length}::date`);
    }
    if (["OPEN", "PARTIAL", "SETTLED"].includes(String(filter.status).toUpperCase())) {
      params.push(String(filter.status).toUpperCase());
      clauses.push(`CASE WHEN o.amount_paid >= o.amount THEN 'SETTLED' WHEN o.amount_paid > 0 THEN 'PARTIAL' ELSE 'OPEN' END = $${params.length}`);
    }
    if (filter.search?.trim()) {
      params.push(`%${filter.search.trim()}%`);
      clauses.push(`(o.invoice_no ILIKE $${params.length} OR o.payer_name ILIKE $${params.length} OR o.payer_email ILIKE $${params.length} OR o.tax_name ILIKE $${params.length} OR o.tax_code ILIKE $${params.length} OR EXISTS (SELECT 1 FROM system.tax_obligation_payments p WHERE p.tax_obligation_id = o.id AND (p.ntpn ILIKE $${params.length} OR p.reference_no ILIKE $${params.length})))`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [items, summary] = await Promise.all([
      this.db.query(
        `SELECT o.id, o.invoice_id, o.invoice_no, o.user_id, o.payer_name, o.payer_email,
                o.source_type, o.tax_type_id, o.tax_code, o.tax_name, o.tax_rate,
                o.period_start, o.tax_base, o.amount, o.amount_paid,
                GREATEST(o.amount - o.amount_paid, 0)::numeric AS outstanding,
                CASE WHEN o.amount_paid >= o.amount THEN 'SETTLED' WHEN o.amount_paid > 0 THEN 'PARTIAL' ELSE 'OPEN' END AS status,
                o.created_at, i.paid_at AS invoice_paid_at,
                EXISTS (SELECT 1 FROM system.onboarding_invoice_snapshots s WHERE s.invoice_id = o.invoice_id) AS invoice_available
         FROM system.tax_obligations o
         LEFT JOIN system.system_invoices i ON i.id = o.invoice_id
         ${where}
         ORDER BY o.period_start DESC, o.created_at DESC, o.invoice_no ASC`,
        params,
      ),
      this.db.query(
        `SELECT COUNT(*)::int AS obligation_count,
                COALESCE(SUM(o.amount), 0)::numeric AS total_tax,
                COALESCE(SUM(o.amount_paid), 0)::numeric AS total_paid,
                COALESCE(SUM(GREATEST(o.amount - o.amount_paid, 0)), 0)::numeric AS outstanding,
                COUNT(*) FILTER (WHERE o.amount_paid >= o.amount)::int AS settled_count,
                COUNT(*) FILTER (WHERE o.amount_paid < o.amount)::int AS open_count
         FROM system.tax_obligations o ${where}`,
        params,
      ),
    ]);
    const totals = summary.rows[0] ?? {};
    return {
      data: items.rows,
      summary: {
        obligation_count: Number(totals.obligation_count ?? 0),
        total_tax: Number(totals.total_tax ?? 0),
        total_paid: Number(totals.total_paid ?? 0),
        outstanding: Number(totals.outstanding ?? 0),
        settled_count: Number(totals.settled_count ?? 0),
        open_count: Number(totals.open_count ?? 0),
      },
    };
  }

  async detail(id: string) {
    const obligation = await this.db.query(
      `SELECT o.id, o.invoice_id, o.invoice_no, o.user_id, o.payer_name, o.payer_email,
              o.source_type, o.tax_type_id, o.tax_code, o.tax_name, o.tax_rate,
              o.period_start, o.tax_base, o.amount, o.amount_paid,
              GREATEST(o.amount - o.amount_paid, 0)::numeric AS outstanding,
              CASE WHEN o.amount_paid >= o.amount THEN 'SETTLED' WHEN o.amount_paid > 0 THEN 'PARTIAL' ELSE 'OPEN' END AS status,
              o.created_at, i.paid_at AS invoice_paid_at, i.status AS invoice_status,
              EXISTS (SELECT 1 FROM system.onboarding_invoice_snapshots s WHERE s.invoice_id = o.invoice_id) AS invoice_available
       FROM system.tax_obligations o
       LEFT JOIN system.system_invoices i ON i.id = o.invoice_id
       WHERE o.id = $1::uuid LIMIT 1`,
      [id],
    );
    if (!obligation.rowCount) throw new NotFoundException("Catatan PPN tidak ditemukan.");
    const payments = await this.db.query(
      `SELECT p.id, p.payment_date, p.amount, p.billing_code, p.ntpn, p.reference_no,
              p.receipt_url, p.notes, p.created_at, u.nama AS recorded_by
       FROM system.tax_obligation_payments p
       LEFT JOIN core.users u ON u.id = p.created_by
       WHERE p.tax_obligation_id = $1::uuid
       ORDER BY p.payment_date DESC, p.created_at DESC`,
      [id],
    );
    return { ...obligation.rows[0], payments: payments.rows };
  }

  async invoice(id: string) {
    const result = await this.db.query(
      `SELECT s.invoice_id, s.system_company_id, s.invoice_no, s.source_type, s.payer_name, s.payer_email,
              s.company_data, s.tenant_data, s.unit_usaha_data, s.pricing_data, s.issuer_data,
              s.subtotal, s.tax_amount, s.total, s.paid_at
       FROM system.onboarding_invoice_snapshots s
       JOIN system.tax_obligations o ON o.invoice_id = s.invoice_id
       WHERE o.id = $1::uuid
       LIMIT 1`,
      [id],
    );
    if (!result.rowCount) throw new NotFoundException("Arsip invoice tidak tersedia untuk catatan PPN ini.");
    return result.rows[0];
  }

  async recordPayment(id: string, dto: any, adminId?: string) {
    const paymentDate = String(dto.payment_date ?? "").trim();
    const parsedPaymentDate = /^\d{4}-\d{2}-\d{2}$/.test(paymentDate)
      ? new Date(`${paymentDate}T00:00:00.000Z`)
      : null;
    if (!parsedPaymentDate || Number.isNaN(parsedPaymentDate.getTime()) || parsedPaymentDate.toISOString().slice(0, 10) !== paymentDate) {
      throw new BadRequestException("Tanggal setor harus diisi dengan format yang valid.");
    }
    const amount = Number(dto.amount);
    if (!Number.isFinite(amount) || amount <= 0) throw new BadRequestException("Nominal setoran harus lebih dari 0.");
    const receiptUrl = String(dto.receipt_url ?? "").trim();
    if (receiptUrl && !/^https?:\/\//i.test(receiptUrl)) {
      throw new BadRequestException("Tautan bukti setor harus menggunakan URL http atau https.");
    }
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const selected = await client.query(
        `SELECT id, system_company_id, amount, amount_paid FROM system.tax_obligations WHERE id = $1::uuid FOR UPDATE`,
        [id],
      );
      const row = selected.rows[0];
      if (!row) throw new NotFoundException("Catatan PPN tidak ditemukan.");
      const outstanding = Number(row.amount) - Number(row.amount_paid);
      if (amount > outstanding + 0.005) throw new BadRequestException("Nominal setoran melebihi sisa kewajiban PPN.");
      const inserted = await client.query(
        `INSERT INTO system.tax_obligation_payments
           (system_company_id, tax_obligation_id, payment_date, amount, billing_code, ntpn, reference_no, receipt_url, notes, created_by)
         VALUES ($1::uuid, $2::uuid, $3::date, $4, $5, $6, $7, $8, $9, $10::uuid)
         RETURNING id`,
        [row.system_company_id, id, paymentDate, amount, dto.billing_code?.trim() || null, dto.ntpn?.trim() || null, dto.reference_no?.trim() || null, receiptUrl || null, dto.notes?.trim() || null, adminId || null],
      );
      await client.query(
        `UPDATE system.tax_obligations SET amount_paid = amount_paid + $2, updated_at = NOW() WHERE id = $1::uuid`,
        [id, amount],
      );
      await client.query("COMMIT");
      return { id: inserted.rows[0].id, tax_obligation_id: id, amount, payment_date: paymentDate };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}
