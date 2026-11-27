import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

type ReceiptFilter = {
  search?: string;
  source_type?: string;
  date_from?: string;
  date_to?: string;
  page?: string | number;
};

type ReceiptAdminScope = {
  id?: string;
  isSuperAdmin?: boolean;
  admin_scope_level?: string | null;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
};

function appendRegionScope(clauses: string[], params: unknown[], admin?: ReceiptAdminScope) {
  const level = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
  if (admin?.isSuperAdmin === true || level === "GLOBAL") return;

  const provinceId = String(admin?.admin_province_id ?? "").trim();
  const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
  if (level === "PROVINCE" && provinceId) {
    params.push(provinceId);
    clauses.push(`provinsi_id = $${params.length}::text`);
    return;
  }
  if (level === "KABUPATEN" && provinceId && kabupatenId) {
    params.push(provinceId, kabupatenId);
    clauses.push(`provinsi_id = $${params.length - 1}::text AND kabupaten_id = $${params.length}::text`);
    return;
  }

  // Fail closed when a non-global administrator has no valid assignment.
  clauses.push("FALSE");
}

const RECEIPT_ROWS_SQL = `
  SELECT
    l.id,
    l.transaction_id,
    l.source_type,
    l.source_reference,
    l.source_owner_id,
    l.description,
    l.posting_date,
    l.created_at,
    l.amount_in AS amount,
    l.currency_code,
    l.company_id AS system_company_id,
    a.id AS account_id,
    a.account_name,
    a.account_code,
    a.account_type,
    COALESCE(ft.payment_method, ps.payment_method) AS payment_method,
    COALESCE(ft.reference_no, ps.reference) AS transaction_reference,
    ps.id AS payment_session_id,
    i.id AS invoice_id,
    i.invoice_no,
    i.status AS invoice_status,
    i.paid_at,
    COALESCE(
      s.payer_name,
      NULLIF(BTRIM(s.tenant_data->>'store_name'), ''),
      NULLIF(BTRIM(s.company_data->>'nama_perusahaan'), ''),
      NULLIF(BTRIM(s.company_data->>'company_name'), ''),
      u.nama
    ) AS payer_name,
    COALESCE(s.payer_email, u.email) AS payer_email,
    s.source_type AS invoice_source_type,
    (s.invoice_id IS NOT NULL) AS invoice_available,
    COALESCE(
      NULLIF(s.company_data->>'provinsi_id', ''),
      NULLIF(s.company_data->>'provinceId', ''),
      NULLIF(s.tenant_data->>'provinsi_id', ''),
      NULLIF(s.tenant_data->>'provinceId', ''),
      NULLIF(tenant_request.provinsi_id, ''),
      NULLIF(company_draft.company_data->>'provinsi_id', ''),
      NULLIF(company_draft.company_data->>'provinceId', ''),
      user_region.provinsi_id
    )::text AS provinsi_id,
    COALESCE(
      NULLIF(s.company_data->>'kabupaten_id', ''),
      NULLIF(s.company_data->>'regencyId', ''),
      NULLIF(s.tenant_data->>'kabupaten_id', ''),
      NULLIF(s.tenant_data->>'regencyId', ''),
      NULLIF(tenant_request.kabupaten_id, ''),
      NULLIF(company_draft.company_data->>'kabupaten_id', ''),
      NULLIF(company_draft.company_data->>'regencyId', ''),
      user_region.kabupaten_id
    )::text AS kabupaten_id
  FROM finance.cash_ledger l
  JOIN system.system_company sc ON sc.id = l.company_id
  LEFT JOIN finance.cash_accounts a ON a.id = l.account_id AND a.company_id = l.company_id
  LEFT JOIN finance.transactions ft ON ft.id = l.transaction_id
  LEFT JOIN marketplace.payment_sessions ps
    ON UPPER(COALESCE(l.source_type, '')) = 'MARKETPLACE_PAYMENT'
   AND ps.reference = l.source_reference
  LEFT JOIN system.system_invoices i
    ON UPPER(COALESCE(l.source_type, '')) = 'SYSTEM_PAYMENT'
   AND i.invoice_no = l.source_reference
  LEFT JOIN system.onboarding_invoice_snapshots s ON s.invoice_id = i.id
  LEFT JOIN core.users u ON u.id = COALESCE(i.user_id, l.source_owner_id)
  LEFT JOIN LATERAL (
    SELECT r.provinsi_id::text AS provinsi_id, r.kabupaten_id::text AS kabupaten_id
    FROM core.tenant_onboarding_requests r
    WHERE r.user_id = i.user_id
      AND r.created_at <= i.created_at + INTERVAL '10 minutes'
      AND r.created_at >= i.created_at - INTERVAL '45 days'
    ORDER BY ABS(EXTRACT(EPOCH FROM (r.created_at - i.created_at))) ASC, r.created_at DESC
    LIMIT 1
  ) tenant_request ON TRUE
  LEFT JOIN LATERAL (
    SELECT d.company_data
    FROM companies.setup_drafts d
    WHERE d.user_id = i.user_id
      AND d.created_at <= i.created_at + INTERVAL '10 minutes'
      AND d.created_at >= i.created_at - INTERVAL '45 days'
    ORDER BY ABS(EXTRACT(EPOCH FROM (d.created_at - i.created_at))) ASC, d.created_at DESC
    LIMIT 1
  ) company_draft ON TRUE
  LEFT JOIN core.user_profiles up ON up.user_id = COALESCE(i.user_id, l.source_owner_id)
  LEFT JOIN LATERAL (
    SELECT ua.provinsi_id::text AS provinsi_id, ua.kabupaten_id::text AS kabupaten_id
    FROM core.user_addresses ua
    WHERE ua.user_id = COALESCE(i.user_id, l.source_owner_id) AND ua.is_active = TRUE
    ORDER BY ua.is_primary DESC, ua.created_at DESC
    LIMIT 1
  ) primary_address ON TRUE
  LEFT JOIN LATERAL (
    SELECT
      COALESCE(primary_address.provinsi_id, up.provinsi_id::text, u.province_id::text) AS provinsi_id,
      COALESCE(primary_address.kabupaten_id, up.kabupaten_id::text) AS kabupaten_id
  ) user_region ON TRUE
  WHERE l.amount_in > 0
    AND l.tenant_id IS NULL
    AND UPPER(COALESCE(l.source_type, '')) IN ('SYSTEM_PAYMENT', 'MARKETPLACE_PAYMENT')
`;

function validateDate(value: string | undefined, label: string) {
  if (!value) return undefined;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = match ? new Date(`${value}T00:00:00.000Z`) : null;
  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException(`${label} harus menggunakan tanggal yang valid.`);
  }
  return value;
}

@Injectable()
export class SystemReceiptsAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async list(filter: ReceiptFilter = {}, admin?: ReceiptAdminScope) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    const search = filter.search?.trim();
    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      clauses.push(`(COALESCE(invoice_no, source_reference, '') ILIKE ${p}
        OR COALESCE(payer_name, '') ILIKE ${p}
        OR COALESCE(payer_email, '') ILIKE ${p}
        OR COALESCE(description, '') ILIKE ${p}
        OR COALESCE(account_name, '') ILIKE ${p}
        OR COALESCE(source_type, '') ILIKE ${p})`);
    }
    const sourceType = String(filter.source_type ?? "").trim().toUpperCase();
    if (sourceType && sourceType !== "ALL") {
      params.push(sourceType);
      clauses.push(`UPPER(COALESCE(source_type, '')) = $${params.length}`);
    }
    const dateFrom = validateDate(filter.date_from, "Tanggal awal");
    if (dateFrom) {
      params.push(dateFrom);
      clauses.push(`posting_date >= $${params.length}::date`);
    }
    const dateTo = validateDate(filter.date_to, "Tanggal akhir");
    if (dateTo) {
      params.push(dateTo);
      clauses.push(`posting_date <= $${params.length}::date`);
    }
    if (dateFrom && dateTo && dateFrom > dateTo) {
      throw new BadRequestException("Rentang tanggal penerimaan tidak valid.");
    }
    appendRegionScope(clauses, params, admin);
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const page = Math.max(1, Math.floor(Number(filter.page) || 1));
    const pageSize = 50;
    const offset = (page - 1) * pageSize;
    const pageParams = [...params, pageSize, offset];

    const [items, totals] = await Promise.all([
      this.db.query(
        `WITH receipt_rows AS (${RECEIPT_ROWS_SQL})
         SELECT * FROM receipt_rows ${where}
         ORDER BY posting_date DESC NULLS LAST, created_at DESC, id DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        pageParams,
      ),
      this.db.query(
        `WITH receipt_rows AS (${RECEIPT_ROWS_SQL})
         SELECT COUNT(*)::int AS receipt_count,
                COALESCE(SUM(amount), 0)::numeric AS total_amount,
                COALESCE(SUM(amount) FILTER (WHERE posting_date >= date_trunc('month', CURRENT_DATE)::date), 0)::numeric AS amount_this_month,
                COUNT(*) FILTER (WHERE UPPER(COALESCE(source_type, '')) = 'SYSTEM_PAYMENT')::int AS subscription_receipt_count,
                COUNT(*) FILTER (WHERE UPPER(COALESCE(source_type, '')) = 'MARKETPLACE_PAYMENT')::int AS marketplace_receipt_count
         FROM receipt_rows ${where}`,
        params,
      ),
    ]);

    const summary = totals.rows[0] ?? {};
    const rowCount = Number(summary.receipt_count ?? 0);
    return {
      data: items.rows,
      summary: {
        receipt_count: rowCount,
        total_amount: Number(summary.total_amount ?? 0),
        amount_this_month: Number(summary.amount_this_month ?? 0),
        subscription_receipt_count: Number(summary.subscription_receipt_count ?? 0),
        marketplace_receipt_count: Number(summary.marketplace_receipt_count ?? 0),
      },
      pagination: { page, page_size: pageSize, total: rowCount, page_count: Math.max(1, Math.ceil(rowCount / pageSize)) },
    };
  }
}
