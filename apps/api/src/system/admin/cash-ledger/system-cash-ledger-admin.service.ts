import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";

type LedgerFilters = { account_id?: string; direction?: string; search?: string; date_from?: string; date_to?: string; page?: string | number };
type ManualLedgerMutation = {
  account_id?: string;
  direction?: string;
  posting_date?: string;
  amount?: number | string;
  source_reference?: string;
  description?: string;
};

const SYSTEM_ACCOUNTS_SQL = `
  SELECT a.id, a.account_name, a.account_code, a.account_type, a.bank_name,
         NULLIF(BTRIM(a.account_number::text), '') AS account_number,
         a.account_holder_name, a.bank_logo, a.description, a.is_active,
         a.created_at,
         COALESCE(SUM(l.amount_in), 0)::numeric AS total_in,
         COALESCE(SUM(l.amount_out), 0)::numeric AS total_out,
         COALESCE(SUM(l.amount_in - l.amount_out), 0)::numeric AS balance
  FROM finance.cash_accounts a
  JOIN system.system_company sc ON sc.id = a.company_id
  LEFT JOIN finance.cash_ledger l
    ON l.account_id = a.id AND l.company_id = a.company_id AND l.tenant_id IS NULL
  WHERE a.tenant_id IS NULL
  GROUP BY a.id
`;

const SYSTEM_ENTRIES_SQL = `
  SELECT l.id, l.account_id, a.account_name, a.account_code, a.account_type,
         l.source_type, l.source_reference, l.description, l.amount_in, l.amount_out,
         l.currency_code, l.posting_date, l.created_at, l.transaction_id,
         l.source_owner_id, u.nama AS recorded_by,
         CASE WHEN l.amount_in > 0 THEN 'IN' ELSE 'OUT' END AS direction
  FROM finance.cash_ledger l
  JOIN system.system_company sc ON sc.id = l.company_id
  LEFT JOIN finance.cash_accounts a ON a.id = l.account_id AND a.company_id = l.company_id
  LEFT JOIN core.users u ON u.id = l.source_owner_id
  WHERE l.tenant_id IS NULL
    AND (l.amount_in > 0 OR l.amount_out > 0)
`;

function validDate(value: string | undefined, label: string) {
  if (!value) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException(`${label} harus menggunakan tanggal yang valid.`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException(`${label} harus menggunakan tanggal yang valid.`);
  }
  return value;
}

@Injectable()
export class SystemCashLedgerAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async createManualEntry(body: ManualLedgerMutation, adminId: string) {
    const accountId = String(body.account_id ?? "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(accountId)) {
      throw new BadRequestException("Akun kas/bank harus dipilih.");
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(adminId)) {
      throw new BadRequestException("Identitas administrator tidak valid.");
    }

    const direction = String(body.direction ?? "").trim().toUpperCase();
    if (direction !== "IN" && direction !== "OUT") {
      throw new BadRequestException("Arah mutasi harus uang masuk atau uang keluar.");
    }
    const amount = Number(body.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new BadRequestException("Nominal mutasi harus berupa angka bulat lebih dari nol.");
    }
    const postingDate = validDate(String(body.posting_date ?? ""), "Tanggal mutasi");
    if (!postingDate) throw new BadRequestException("Tanggal mutasi wajib diisi.");

    const reference = String(body.source_reference ?? "").trim();
    if (reference.length > 150) throw new BadRequestException("Nomor referensi maksimal 150 karakter.");
    const description = String(body.description ?? "").trim();
    if (!description) throw new BadRequestException("Keterangan mutasi wajib diisi.");
    if (description.length > 500) throw new BadRequestException("Keterangan mutasi maksimal 500 karakter.");

    const amountIn = direction === "IN" ? amount : 0;
    const amountOut = direction === "OUT" ? amount : 0;
    const sourceType = direction === "IN" ? "MANUAL_MUTATION_IN" : "MANUAL_MUTATION_OUT";
    const dcFlag = direction === "IN" ? "D" : "C";
    const result = await this.db.query(
      `INSERT INTO finance.cash_ledger (
         company_id, account_id, tenant_id, posting_date, source_type,
         source_reference, source_owner_id, description, amount_in, amount_out,
         dc_flag, currency_code, posted_by
       )
       SELECT a.company_id, a.id, NULL, $2::date, $3, NULLIF($4, ''), $5::uuid,
              $6, $7::numeric, $8::numeric, $9, 'IDR', $5::uuid
       FROM finance.cash_accounts a
       WHERE a.id = $1::uuid
         AND a.tenant_id IS NULL
         AND a.is_active = TRUE
         AND EXISTS (SELECT 1 FROM system.system_company sc WHERE sc.id = a.company_id)
       RETURNING id`,
      [accountId, postingDate, sourceType, reference, adminId, description, amountIn, amountOut, dcFlag],
    );
    if (!result.rowCount) throw new BadRequestException("Akun kas/bank tidak aktif atau bukan milik System.");
    return { success: true, data: { id: result.rows[0].id } };
  }

  async listAccounts() {
    const [accounts, totals] = await Promise.all([
      this.db.query(`${SYSTEM_ACCOUNTS_SQL} ORDER BY a.is_active DESC, a.account_name ASC`),
      this.db.query(`SELECT COUNT(*)::int AS account_count,
          COUNT(*) FILTER (WHERE is_active)::int AS active_count,
          COALESCE(SUM(balance), 0)::numeric AS total_balance
        FROM (${SYSTEM_ACCOUNTS_SQL}) accounts`),
    ]);
    const summary = totals.rows[0] ?? {};
    return {
      data: accounts.rows,
      summary: {
        account_count: Number(summary.account_count ?? 0),
        active_count: Number(summary.active_count ?? 0),
        total_balance: Number(summary.total_balance ?? 0),
      },
    };
  }

  async listEntries(filter: LedgerFilters = {}) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filter.account_id) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(filter.account_id)) {
        throw new BadRequestException("Akun kas/bank tidak valid.");
      }
      params.push(filter.account_id);
      clauses.push(`account_id = $${params.length}::uuid`);
    }
    const direction = String(filter.direction ?? "").toUpperCase();
    if (direction && direction !== "ALL") {
      if (!["IN", "OUT"].includes(direction)) throw new BadRequestException("Arah mutasi tidak valid.");
      params.push(direction);
      clauses.push(`direction = $${params.length}`);
    }
    const search = filter.search?.trim();
    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      clauses.push(`(COALESCE(account_name, '') ILIKE ${p}
        OR COALESCE(source_type, '') ILIKE ${p}
        OR COALESCE(source_reference, '') ILIKE ${p}
        OR COALESCE(description, '') ILIKE ${p}
        OR COALESCE(recorded_by, '') ILIKE ${p})`);
    }
    const dateFrom = validDate(filter.date_from, "Tanggal awal");
    if (dateFrom) { params.push(dateFrom); clauses.push(`posting_date >= $${params.length}::date`); }
    const dateTo = validDate(filter.date_to, "Tanggal akhir");
    if (dateTo) { params.push(dateTo); clauses.push(`posting_date <= $${params.length}::date`); }
    if (dateFrom && dateTo && dateFrom > dateTo) throw new BadRequestException("Rentang tanggal mutasi tidak valid.");

    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const page = Math.max(1, Math.floor(Number(filter.page) || 1));
    const pageSize = 50;
    const [items, totals] = await Promise.all([
      this.db.query(
        `WITH ledger_rows AS (${SYSTEM_ENTRIES_SQL})
         SELECT * FROM ledger_rows ${where}
         ORDER BY posting_date DESC NULLS LAST, created_at DESC, id DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, pageSize, (page - 1) * pageSize],
      ),
      this.db.query(
        `WITH ledger_rows AS (${SYSTEM_ENTRIES_SQL})
         SELECT COUNT(*)::int AS entry_count,
           COALESCE(SUM(amount_in), 0)::numeric AS amount_in,
           COALESCE(SUM(amount_out), 0)::numeric AS amount_out
         FROM ledger_rows ${where}`,
        params,
      ),
    ]);
    const summary = totals.rows[0] ?? {};
    const total = Number(summary.entry_count ?? 0);
    return {
      data: items.rows,
      summary: { entry_count: total, amount_in: Number(summary.amount_in ?? 0), amount_out: Number(summary.amount_out ?? 0) },
      pagination: { page, page_size: pageSize, total, page_count: Math.max(1, Math.ceil(total / pageSize)) },
    };
  }

  async entryDetail(id: string) {
    const result = await this.db.query(
      `WITH ledger_rows AS (${SYSTEM_ENTRIES_SQL}) SELECT * FROM ledger_rows WHERE id = $1::uuid LIMIT 1`,
      [id],
    );
    if (!result.rowCount) throw new NotFoundException("Mutasi kas/bank tidak ditemukan.");
    return result.rows[0];
  }
}
