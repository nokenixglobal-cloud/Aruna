import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";
import { randomUUID } from "crypto";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SELLER_DIRECTORY_SQL = `
  SELECT 'TENANT'::text AS seller_type, id AS seller_id,
         COALESCE(NULLIF(BTRIM(nama), ''), slug, 'Tenant') AS seller_name,
         bank_name, bank_account AS bank_account_number, bank_holder AS bank_account_holder
  FROM core.tenants
  UNION ALL
  SELECT 'COMPANY_UNIT'::text, cu.unit_uuid,
         COALESCE(NULLIF(BTRIM(cu.unit_name), ''), 'Unit Usaha'),
         COALESCE(NULLIF(BTRIM(cu.bank_name), ''), bank.bank_name),
         COALESCE(NULLIF(BTRIM(cu.bank_account), ''), bank.account_number),
         COALESCE(NULLIF(BTRIM(cu.bank_holder), ''), bank.account_holder_name)
  FROM companies.company_units cu
  LEFT JOIN LATERAL (
    SELECT ca.bank_name, ca.account_number::text AS account_number, ca.account_holder_name
    FROM companies.company_unit_bank_accounts cba
    JOIN finance.cash_accounts ca ON ca.id = cba.account_id
    WHERE cba.unit_uuid = cu.unit_uuid AND ca.account_type = 'BANK'
    ORDER BY ca.is_active DESC, ca.created_at DESC
    LIMIT 1
  ) bank ON TRUE
`;
const SELLERS_SQL = `
  WITH seller_directory AS (
    SELECT 'TENANT'::text AS seller_type, t.id AS seller_id,
           COALESCE(NULLIF(BTRIM(t.nama), ''), t.slug, 'Tenant') AS seller_name,
           NULL::text AS parent_name, t.bank_name, t.bank_account AS bank_account_number,
           t.bank_holder AS bank_account_holder
    FROM core.tenants t
    UNION ALL
    SELECT 'COMPANY_UNIT'::text, cu.unit_uuid,
           COALESCE(NULLIF(BTRIM(cu.unit_name), ''), 'Unit Usaha'),
           c.company_name::text,
           COALESCE(NULLIF(BTRIM(cu.bank_name), ''), bank.bank_name),
           COALESCE(NULLIF(BTRIM(cu.bank_account), ''), bank.account_number),
           COALESCE(NULLIF(BTRIM(cu.bank_holder), ''), bank.account_holder_name)
    FROM companies.company_units cu
    JOIN companies.company c ON c.id = cu.company_id
    LEFT JOIN LATERAL (
      SELECT ca.bank_name, ca.account_number::text AS account_number, ca.account_holder_name
      FROM companies.company_unit_bank_accounts cba
      JOIN finance.cash_accounts ca ON ca.id = cba.account_id
      WHERE cba.unit_uuid = cu.unit_uuid AND ca.account_type = 'BANK'
      ORDER BY ca.is_active DESC, ca.created_at DESC
      LIMIT 1
    ) bank ON TRUE
  ), pending AS (
    SELECT a.seller_type, COALESCE(a.tenant_id, a.unit_uuid) AS seller_id,
           DATE_TRUNC('week', o.updated_at)::date AS period_start,
           (DATE_TRUNC('week', o.updated_at) + INTERVAL '6 days')::date AS period_end,
           COUNT(*)::int AS order_count,
           MIN(o.updated_at) AS oldest_order_at,
           MAX(o.updated_at) AS latest_order_at,
           COALESCE(SUM(a.product_subtotal), 0)::numeric AS product_subtotal,
           COALESCE(SUM(a.marketplace_fee_amount), 0)::numeric AS marketplace_fee_amount,
           COALESCE(SUM(a.product_tax_amount), 0)::numeric AS product_tax_amount,
           COALESCE(SUM(a.seller_payable_amount), 0)::numeric AS payable_amount
    FROM marketplace.order_payment_allocations a
    JOIN inventory.orders o ON o.id = a.order_id
    WHERE a.settlement_id IS NULL
      AND (UPPER(o.status) IN ('DELIVERED', 'COMPLETED', 'DONE') OR UPPER(o.shipping_status) = 'DELIVERED')
    GROUP BY a.seller_type, COALESCE(a.tenant_id, a.unit_uuid), DATE_TRUNC('week', o.updated_at)::date,
             (DATE_TRUNC('week', o.updated_at) + INTERVAL '6 days')::date
  )
  SELECT p.*, d.seller_name, d.parent_name, d.bank_name,
         d.bank_account_number, d.bank_account_holder
  FROM pending p
  LEFT JOIN seller_directory d ON d.seller_type = p.seller_type AND d.seller_id = p.seller_id
`;

function pageValue(value: unknown) {
  return Math.max(1, Math.floor(Number(value) || 1));
}

function validDate(value: unknown) {
  const date = String(value ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new BadRequestException("Tanggal pembayaran wajib menggunakan format yang valid.");
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) throw new BadRequestException("Tanggal pembayaran tidak valid.");
  return date;
}

@Injectable()
export class SellerPaymentsAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private assertGlobalAdmin(admin: any) {
    if (!admin?.isSuperAdmin && String(admin?.admin_scope_level ?? "").toUpperCase() !== "GLOBAL") {
      throw new ForbiddenException("Data pembayaran penjual hanya tersedia untuk administrator pusat dengan cakupan global.");
    }
  }

  async listPending(query: { search?: string; page?: string }, admin: any) {
    this.assertGlobalAdmin(admin);
    const page = pageValue(query.page);
    const pageSize = 25;
    const search = String(query.search ?? "").trim();
    const params: unknown[] = [];
    let where = "";
    if (search) {
      params.push(`%${search}%`);
      where = `WHERE (seller_name ILIKE $1 OR COALESCE(parent_name, '') ILIKE $1 OR COALESCE(bank_account_number, '') ILIKE $1 OR seller_type ILIKE $1)`;
    }
    const [rows, count] = await Promise.all([
      this.db.query(`${SELLERS_SQL} ${where} ORDER BY payable_amount DESC, seller_name ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, pageSize, (page - 1) * pageSize]),
      this.db.query(`WITH seller_rows AS (${SELLERS_SQL}) SELECT COUNT(*)::int AS total, COALESCE(SUM(payable_amount),0)::numeric AS payable_total, COALESCE(SUM(order_count),0)::int AS order_count, COUNT(*) FILTER (WHERE bank_account_number IS NULL OR BTRIM(bank_account_number) = '')::int AS missing_bank_count FROM seller_rows ${where}`, params),
    ]);
    const summary = count.rows[0] ?? {};
    const total = Number(summary.total ?? 0);
    return {
      data: rows.rows,
      summary: { seller_count: total, payable_total: Number(summary.payable_total ?? 0), order_count: Number(summary.order_count ?? 0), missing_bank_count: Number(summary.missing_bank_count ?? 0) },
      pagination: { page, page_size: pageSize, total, page_count: Math.max(1, Math.ceil(total / pageSize)) },
    };
  }

  async listSellerAllocations(sellerTypeValue: string, sellerId: string, periodStartValue: string, admin: any) {
    this.assertGlobalAdmin(admin);
    const sellerType = String(sellerTypeValue ?? "").toUpperCase();
    if (!UUID_RE.test(sellerId) || !["TENANT", "COMPANY_UNIT"].includes(sellerType)) throw new BadRequestException("Identitas penjual tidak valid.");
    const periodStart = validDate(periodStartValue);
    const rows = await this.db.query(
      `SELECT a.id, a.order_id, o.order_number, o.customer_name, a.product_subtotal,
              a.marketplace_fee_amount, a.product_tax_amount, a.seller_payable_amount,
              a.created_at, a.payment_session_id, o.updated_at AS eligible_at
       FROM marketplace.order_payment_allocations a
       JOIN inventory.orders o ON o.id = a.order_id
       WHERE a.seller_type = $1 AND COALESCE(a.tenant_id, a.unit_uuid) = $2::uuid
         AND a.settlement_id IS NULL
         AND DATE_TRUNC('week', o.updated_at)::date = $3::date
         AND (UPPER(o.status) IN ('DELIVERED', 'COMPLETED', 'DONE') OR UPPER(o.shipping_status) = 'DELIVERED')
       ORDER BY a.created_at ASC, o.order_number ASC`,
      [sellerType, sellerId, periodStart],
    );
    const directory = await this.db.query(
      `WITH seller_directory AS (
         SELECT 'TENANT'::text AS seller_type, id AS seller_id, COALESCE(NULLIF(BTRIM(nama), ''), slug, 'Tenant') AS seller_name,
                bank_name, bank_account AS bank_account_number, bank_holder AS bank_account_holder, NULL::text AS parent_name
         FROM core.tenants WHERE id = $2::uuid AND $1 = 'TENANT'
         UNION ALL
         SELECT 'COMPANY_UNIT'::text, cu.unit_uuid, COALESCE(NULLIF(BTRIM(cu.unit_name), ''), 'Unit Usaha'),
                COALESCE(NULLIF(BTRIM(cu.bank_name), ''), bank.bank_name),
                COALESCE(NULLIF(BTRIM(cu.bank_account), ''), bank.account_number),
                COALESCE(NULLIF(BTRIM(cu.bank_holder), ''), bank.account_holder_name), c.company_name::text
         FROM companies.company_units cu JOIN companies.company c ON c.id = cu.company_id
         LEFT JOIN LATERAL (SELECT ca.bank_name, ca.account_number::text AS account_number, ca.account_holder_name
           FROM companies.company_unit_bank_accounts cba JOIN finance.cash_accounts ca ON ca.id = cba.account_id
           WHERE cba.unit_uuid = cu.unit_uuid AND ca.account_type = 'BANK' ORDER BY ca.is_active DESC, ca.created_at DESC LIMIT 1) bank ON TRUE
         WHERE cu.unit_uuid = $2::uuid AND $1 = 'COMPANY_UNIT'
       ) SELECT * FROM seller_directory`,
      [sellerType, sellerId],
    );
    if (!directory.rows[0]) throw new NotFoundException("Data penjual tidak ditemukan.");
    const accounts = await this.db.query(
      `SELECT a.id, a.account_name, a.bank_name, a.account_number::text AS account_number,
              COALESCE(SUM(l.amount_in - l.amount_out),0)::numeric AS balance
       FROM finance.cash_accounts a JOIN system.system_company sc ON sc.id = a.company_id AND sc.is_active = TRUE
       LEFT JOIN finance.cash_ledger l ON l.account_id = a.id AND l.company_id = a.company_id AND l.tenant_id IS NULL
       WHERE a.tenant_id IS NULL AND a.is_active = TRUE
       GROUP BY a.id ORDER BY a.account_name`,
    );
    return { seller: directory.rows[0], data: rows.rows, accounts: accounts.rows };
  }

  async listHistory(query: { search?: string; page?: string }, admin: any) {
    this.assertGlobalAdmin(admin);
    const page = pageValue(query.page);
    const pageSize = 25;
    const search = String(query.search ?? "").trim();
    const params: unknown[] = [];
    let where = "";
    if (search) { params.push(`%${search}%`); where = `WHERE (s.settlement_no ILIKE $1 OR s.transfer_reference ILIKE $1 OR COALESCE(t.nama, cu.unit_name, '') ILIKE $1)`; }
    const sql = `SELECT s.id, s.settlement_no, s.seller_type, s.amount, s.bank_name,
       s.bank_account_number, s.bank_account_holder, s.transfer_reference, s.settlement_date,
       s.notes, s.created_at, COALESCE(t.nama, cu.unit_name, 'Penjual') AS seller_name,
       c.company_name AS parent_name, a.account_name AS source_account
       FROM marketplace.seller_settlements s
       LEFT JOIN core.tenants t ON t.id = s.tenant_id
       LEFT JOIN companies.company_units cu ON cu.unit_uuid = s.unit_uuid
       LEFT JOIN companies.company c ON c.id = cu.company_id
       LEFT JOIN finance.cash_accounts a ON a.id = s.cash_account_id`;
    const [items, totals] = await Promise.all([
      this.db.query(`${sql} ${where} ORDER BY settlement_date DESC, created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, pageSize, (page - 1) * pageSize]),
      this.db.query(`SELECT COUNT(*)::int AS total, COALESCE(SUM(amount),0)::numeric AS amount FROM marketplace.seller_settlements s LEFT JOIN core.tenants t ON t.id = s.tenant_id LEFT JOIN companies.company_units cu ON cu.unit_uuid = s.unit_uuid ${where}`, params),
    ]);
    const total = Number(totals.rows[0]?.total ?? 0);
    return { data: items.rows, summary: { settlement_count: total, settled_total: Number(totals.rows[0]?.amount ?? 0) }, pagination: { page, page_size: pageSize, total, page_count: Math.max(1, Math.ceil(total / pageSize)) } };
  }

  async settle(body: Record<string, unknown>, adminId: string, admin: any) {
    this.assertGlobalAdmin(admin);
    if (!UUID_RE.test(adminId)) throw new BadRequestException("Identitas administrator tidak valid.");
    const sellerType = String(body.seller_type ?? "").toUpperCase();
    const sellerId = String(body.seller_id ?? "");
    const accountId = String(body.cash_account_id ?? "");
    const periodStart = validDate(body.period_start);
    const date = new Date().toISOString().slice(0, 10);
    if (!["TENANT", "COMPANY_UNIT"].includes(sellerType) || !UUID_RE.test(sellerId)) throw new BadRequestException("Penjual tidak valid.");
    if (!UUID_RE.test(accountId)) throw new BadRequestException("Pilih rekening sumber System.");

    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const accountResult = await client.query(
        `SELECT a.id, a.company_id, a.account_name
         FROM finance.cash_accounts a JOIN system.system_company sc ON sc.id = a.company_id AND sc.is_active = TRUE
         WHERE a.id = $1::uuid AND a.tenant_id IS NULL AND a.is_active = TRUE
         FOR UPDATE OF a`, [accountId]);
      const account = accountResult.rows[0];
      if (!account) throw new BadRequestException("Rekening sumber bukan rekening System yang aktif.");
      const balanceResult = await client.query(
        `SELECT COALESCE(SUM(amount_in - amount_out),0)::numeric AS balance
         FROM finance.cash_ledger WHERE account_id = $1::uuid AND company_id = $2::uuid AND tenant_id IS NULL`,
        [accountId, account.company_id],
      );
      account.balance = balanceResult.rows[0]?.balance ?? 0;

      const allocations = await client.query(
        `SELECT a.id, a.seller_payable_amount FROM marketplace.order_payment_allocations a
         JOIN inventory.orders o ON o.id = a.order_id
         WHERE a.seller_type = $1 AND COALESCE(a.tenant_id, a.unit_uuid) = $2::uuid
           AND a.settlement_id IS NULL AND DATE_TRUNC('week', o.updated_at)::date = $3::date
           AND (UPPER(o.status) IN ('DELIVERED', 'COMPLETED', 'DONE') OR UPPER(o.shipping_status) = 'DELIVERED')
         ORDER BY a.created_at FOR UPDATE OF a`, [sellerType, sellerId, periodStart]);
      const ids = allocations.rows.map((row) => String(row.id));
      if (!ids.length) throw new BadRequestException("Tidak ada pesanan selesai yang menunggu pembayaran pada rekap minggu ini.");
      const amount = allocations.rows.reduce((sum, row) => sum + Number(row.seller_payable_amount ?? 0), 0);
      if (!Number.isSafeInteger(amount) || amount <= 0) throw new BadRequestException("Jumlah yang akan dibayarkan harus lebih dari nol.");
      if (Number(account.balance ?? 0) < amount) throw new BadRequestException("Saldo rekening System tidak mencukupi untuk pembayaran ini.");

      const existingSettlement = await client.query(
        `SELECT 1 FROM marketplace.seller_settlements
         WHERE seller_type = $1 AND COALESCE(tenant_id, unit_uuid) = $2::uuid AND period_start = $3::date
         LIMIT 1`, [sellerType, sellerId, periodStart]);
      if (existingSettlement.rowCount) throw new BadRequestException("Rekap mingguan ini sudah pernah dibayarkan.");

      const sellerResult = await client.query(
        `SELECT seller_name, bank_name, bank_account_number, bank_account_holder
         FROM (${SELLER_DIRECTORY_SQL}) directory
         WHERE seller_type = $1 AND seller_id = $2::uuid LIMIT 1`, [sellerType, sellerId]);
      const seller = sellerResult.rows[0];
      if (!seller) throw new NotFoundException("Data penjual tidak ditemukan.");
      if (!String(seller.bank_account_number ?? "").trim()) throw new BadRequestException("Rekening tujuan penjual belum lengkap. Lengkapi data bank penjual sebelum mencatat pembayaran.");

      const settlementNo = `PAY-${date.replace(/-/g, "")}-${randomUUID().slice(0, 8).toUpperCase()}`;
      const reference = settlementNo;
      const inserted = await client.query(
        `INSERT INTO marketplace.seller_settlements
          (settlement_no, seller_type, tenant_id, unit_uuid, system_company_id, cash_account_id,
           amount, bank_name, bank_account_number, bank_account_holder, transfer_reference,
           settlement_date, period_start, notes, settled_by)
         VALUES ($1, $2, CASE WHEN $2 = 'TENANT' THEN $3::uuid END,
                 CASE WHEN $2 = 'COMPANY_UNIT' THEN $3::uuid END, $4::uuid, $5::uuid,
                 $6::numeric, $7, $8, $9, $10, $11::date, $12::date, NULL, $13::uuid)
         RETURNING id, settlement_no`,
        [settlementNo, sellerType, sellerId, account.company_id, accountId, amount,
         seller.bank_name, seller.bank_account_number, seller.bank_account_holder, reference, date, periodStart, adminId]);
      const settlement = inserted.rows[0];
      const updated = await client.query(
        `UPDATE marketplace.order_payment_allocations SET settlement_id = $1::uuid
         WHERE id = ANY($2::uuid[]) AND settlement_id IS NULL RETURNING id`, [settlement.id, ids]);
      if (updated.rowCount !== ids.length) throw new BadRequestException("Daftar tagihan berubah selama proses. Pembayaran dibatalkan.");

      await client.query(
        `INSERT INTO finance.cash_ledger
          (company_id, account_id, tenant_id, posting_date, source_type, source_reference,
           source_owner_id, description, amount_in, amount_out, dc_flag, currency_code, posted_by)
         VALUES ($1::uuid, $2::uuid, NULL, $3::date, 'MARKETPLACE_SELLER_SETTLEMENT', $4,
                 $5::uuid, $6, 0, $7::numeric, 'C', 'IDR', $5::uuid)`,
        [account.company_id, accountId, date, settlementNo, adminId,
         `Pembayaran penjual ${seller.seller_name} · referensi transfer ${reference}`, amount]);
      await client.query(
        `INSERT INTO finance.cash_balance (account_id, balance, company_id, tenant_id, updated_at)
         VALUES ($1::uuid, -$2::numeric, $3::uuid, NULL, NOW())
         ON CONFLICT (company_id, account_id) WHERE company_id IS NOT NULL
         DO UPDATE SET balance = finance.cash_balance.balance - $2::numeric, updated_at = NOW()`,
        [accountId, amount, account.company_id]);
      await client.query("COMMIT");
      return { success: true, data: { id: settlement.id, settlement_no: settlement.settlement_no, amount, seller_name: seller.seller_name } };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }
}
