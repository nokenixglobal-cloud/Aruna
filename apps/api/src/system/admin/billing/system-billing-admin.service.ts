import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";

type InvoiceFilter = { search?: string; status?: string; source_type?: string };
type SubscriptionFilter = { search?: string; status?: string; entity_type?: string };
type BillingAdminScope = {
  isSuperAdmin?: boolean;
  admin_scope_level?: string | null;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
};

function appendRegionScope(clauses: string[], params: unknown[], admin?: BillingAdminScope) {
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

  // Fail closed if a non-global admin reaches the service without a valid
  // regional assignment. AdminGuard normally rejects this before the query.
  clauses.push("FALSE");
}

const INVOICE_ROWS_SQL = `
  SELECT
    i.id,
    i.invoice_no,
    i.user_id,
    i.company_id AS system_company_id,
    i.amount,
    LOWER(COALESCE(i.status, 'unpaid')) AS invoice_status,
    i.created_at,
    i.paid_at,
    COALESCE(i.source_type, s.source_type,
      CASE WHEN tenant_request.id IS NOT NULL THEN 'TENANT_ONBOARDING'
           WHEN company_draft.id IS NOT NULL THEN 'COMPANY_ONBOARDING'
           ELSE 'OTHER' END
    ) AS source_type,
    COALESCE(s.payer_name,
      NULLIF(BTRIM(tenant_request.store_name), ''),
      NULLIF(BTRIM(company_draft.company_data->>'nama_perusahaan'), ''),
      NULLIF(BTRIM(company_draft.company_data->>'company_name'), ''),
      u.nama
    ) AS payer_name,
    COALESCE(s.payer_email, u.email) AS payer_email,
    COALESCE(s.company_data, company_draft.company_data, '{}'::jsonb) AS company_data,
    COALESCE(s.tenant_data,
      CASE WHEN tenant_request.id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(
        'store_name', tenant_request.store_name,
        'slug', tenant_request.slug,
        'address', tenant_request.address,
        'provinsi_id', tenant_request.provinsi_id,
        'kabupaten_id', tenant_request.kabupaten_id,
        'billing_cycle', tenant_request.billing_cycle
      ) END,
      '{}'::jsonb
    ) AS tenant_data,
    COALESCE(s.unit_usaha_data, company_draft.unit_usaha_data, '{}'::jsonb) AS unit_usaha_data,
    COALESCE(s.pricing_data, company_draft.pricing_data, '{}'::jsonb) AS pricing_data,
    COALESCE(s.issuer_data, jsonb_build_object(
      'name', issuer.name, 'code', issuer.code, 'address', issuer.alamat,
      'phone', issuer.telepon, 'email', issuer.email, 'website', issuer.website,
      'provinsi_name', province.name, 'kabupaten_name', regency.name
    ), '{}'::jsonb) AS issuer_data,
    COALESCE(s.subtotal, NULLIF(COALESCE(s.pricing_data, company_draft.pricing_data)->>'subtotal', '')::numeric, i.amount) AS subtotal,
    COALESCE(s.tax_amount, NULLIF(COALESCE(s.pricing_data, company_draft.pricing_data)->>'tax_amount', '')::numeric, 0) AS tax_amount,
    COALESCE(s.total, i.amount) AS total,
    COALESCE(s.paid_at, i.paid_at) AS snapshot_paid_at,
    COALESCE(i.payment_deadline_at, tenant_request.payment_deadline_at, company_draft.payment_deadline_at) AS payment_deadline_at,
    CASE
      WHEN LOWER(COALESCE(i.status, 'unpaid')) = 'unpaid'
       AND COALESCE(i.payment_deadline_at, tenant_request.payment_deadline_at, company_draft.payment_deadline_at) < NOW()
        THEN 'OVERDUE'
      WHEN LOWER(COALESCE(i.status, 'unpaid')) = 'paid' THEN 'PAID'
      WHEN LOWER(COALESCE(i.status, 'unpaid')) = 'failed' THEN 'FAILED'
      WHEN LOWER(COALESCE(i.status, 'unpaid')) = 'cancelled' THEN 'CANCELLED'
      ELSE 'UNPAID'
    END AS billing_status,
    (s.invoice_id IS NOT NULL OR tenant_request.id IS NOT NULL OR company_draft.id IS NOT NULL) AS invoice_available,
    COALESCE(
      NULLIF(s.company_data->>'provinsi_id', ''), NULLIF(s.company_data->>'provinceId', ''),
      NULLIF(s.tenant_data->>'provinsi_id', ''), NULLIF(s.tenant_data->>'provinceId', ''),
      NULLIF(tenant_request.provinsi_id, ''),
      NULLIF(company_draft.company_data->>'provinsi_id', ''), NULLIF(company_draft.company_data->>'provinceId', ''),
      user_region.provinsi_id
    )::text AS provinsi_id,
    COALESCE(
      NULLIF(s.company_data->>'kabupaten_id', ''), NULLIF(s.company_data->>'regencyId', ''),
      NULLIF(s.tenant_data->>'kabupaten_id', ''), NULLIF(s.tenant_data->>'regencyId', ''),
      NULLIF(tenant_request.kabupaten_id, ''),
      NULLIF(company_draft.company_data->>'kabupaten_id', ''), NULLIF(company_draft.company_data->>'regencyId', ''),
      user_region.kabupaten_id
    )::text AS kabupaten_id
  FROM system.system_invoices i
  LEFT JOIN core.users u ON u.id = i.user_id
  LEFT JOIN system.onboarding_invoice_snapshots s ON s.invoice_id = i.id
  LEFT JOIN LATERAL (
    SELECT r.id, r.store_name, r.slug, r.address, r.provinsi_id, r.kabupaten_id,
           r.billing_cycle, r.payment_deadline_at
    FROM core.tenant_onboarding_requests r
    WHERE r.user_id = i.user_id
      AND r.created_at <= i.created_at + INTERVAL '10 minutes'
      AND r.created_at >= i.created_at - INTERVAL '45 days'
    ORDER BY ABS(EXTRACT(EPOCH FROM (r.created_at - i.created_at))) ASC, r.created_at DESC
    LIMIT 1
  ) tenant_request ON TRUE
  LEFT JOIN LATERAL (
    SELECT d.id, d.company_data, d.unit_usaha_data, d.pricing_data, d.payment_deadline_at
    FROM companies.setup_drafts d
    WHERE d.user_id = i.user_id
      AND d.created_at <= i.created_at + INTERVAL '10 minutes'
      AND d.created_at >= i.created_at - INTERVAL '45 days'
    ORDER BY ABS(EXTRACT(EPOCH FROM (d.created_at - i.created_at))) ASC, d.created_at DESC
    LIMIT 1
  ) company_draft ON TRUE
  LEFT JOIN core.user_profiles up ON up.user_id = i.user_id
  LEFT JOIN LATERAL (
    SELECT ua.provinsi_id::text AS provinsi_id, ua.kabupaten_id::text AS kabupaten_id
    FROM core.user_addresses ua
    WHERE ua.user_id = i.user_id AND ua.is_active = TRUE
    ORDER BY ua.is_primary DESC, ua.created_at DESC
    LIMIT 1
  ) primary_address ON TRUE
  LEFT JOIN LATERAL (
    SELECT
      COALESCE(primary_address.provinsi_id, up.provinsi_id::text, u.province_id::text) AS provinsi_id,
      COALESCE(primary_address.kabupaten_id, up.kabupaten_id::text) AS kabupaten_id
  ) user_region ON TRUE
  LEFT JOIN LATERAL (
    SELECT sc.name, sc.code, sc.alamat, sc.telepon, sc.email, sc.website, sc.provinsi_id, sc.kabupaten_id
    FROM system.system_company sc WHERE sc.is_active = TRUE ORDER BY sc.created_at ASC LIMIT 1
  ) issuer ON TRUE
  LEFT JOIN wilayah.provinsi province ON province.id = issuer.provinsi_id
  LEFT JOIN wilayah.kabupaten regency ON regency.id = issuer.kabupaten_id
`;

const SUBSCRIPTION_ROWS_SQL = `
  WITH subscriptions AS (
    SELECT
      'COMPANY'::text AS entity_type, c.id::text AS subscription_id, c.user_id,
      TRIM(CONCAT_WS(' ', NULLIF(c.company_type, ''), c.company_name)) AS customer_name,
      COALESCE(NULLIF(company_type_config.nama, ''), NULLIF(c.company_type, ''), 'Langganan Company') AS item_name,
      COALESCE(c.subscription_billing_cycle, '') AS billing_cycle,
      COALESCE(c.subscription_started_at, c.created_at) AS started_at,
      COALESCE(c.subscription_amount, company_price.final_price) AS amount,
      COALESCE(c.payment_due_at, CASE UPPER(c.subscription_billing_cycle)
        WHEN 'YEARLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 month' END) AS due_at,
      c.is_active AND COALESCE(u.is_approved, TRUE) AS is_active,
      c.created_at,
      (c.subscription_amount IS NULL AND company_price.final_price IS NOT NULL) AS amount_from_current_price,
      NULL::text AS parent_name,
      c.provinsi_id::text AS provinsi_id,
      c.kabupaten_id::text AS kabupaten_id
    FROM companies.company c
    LEFT JOIN core.users u ON u.id = c.user_id
    LEFT JOIN settings.company_types company_type_config ON company_type_config.kode = c.company_type_kode
    LEFT JOIN LATERAL (
      SELECT p.final_price FROM master.pricing_company_types p
      WHERE p.company_type_id = company_type_config.id
        AND p.billing_cycle = c.subscription_billing_cycle AND p.is_active = TRUE
      ORDER BY p.updated_at DESC LIMIT 1
    ) company_price ON TRUE

    UNION ALL

    SELECT
      'UNIT'::text, cu.unit_uuid::text, COALESCE(c.owner_user_id, c.user_id),
      cu.unit_name,
      COALESCE(bu.nama, 'Langganan Unit Usaha'),
      COALESCE(cu.subscription_billing_cycle, ''),
      COALESCE(cu.subscription_started_at, cu.created_at),
      COALESCE(cu.subscription_amount, unit_price.final_price),
      COALESCE(cu.payment_due_at, CASE UPPER(cu.subscription_billing_cycle)
        WHEN 'YEARLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 month' END),
      cu.is_active AND c.is_active,
      cu.created_at,
      (cu.subscription_amount IS NULL AND unit_price.final_price IS NOT NULL),
      c.company_name,
      COALESCE(cu.provinsi_id, c.provinsi_id)::text,
      COALESCE(cu.kabupaten_id, c.kabupaten_id)::text
    FROM companies.company_units cu
    JOIN companies.company c ON c.id = cu.company_id
    LEFT JOIN master.bidang_usaha bu ON bu.id = cu.bidang_usaha_id
    LEFT JOIN LATERAL (
      SELECT p.final_price FROM master.pricing_bidang_usaha p
      WHERE p.bidang_usaha_id = cu.bidang_usaha_id
        AND p.billing_cycle = cu.subscription_billing_cycle AND p.is_active = TRUE
      ORDER BY p.updated_at DESC LIMIT 1
    ) unit_price ON TRUE

    UNION ALL

    SELECT
      'TENANT'::text, t.id::text, owner.user_id,
      t.nama, COALESCE(bu.nama, 'Langganan Tenant'),
      COALESCE(t.subscription_billing_cycle, ''),
      COALESCE(t.subscription_started_at, t.created_at), t.subscription_amount,
      COALESCE(t.payment_due_at, CASE UPPER(t.subscription_billing_cycle)
        WHEN 'YEARLY' THEN COALESCE(t.subscription_started_at, t.created_at) + INTERVAL '1 year'
        WHEN 'MONTHLY' THEN COALESCE(t.subscription_started_at, t.created_at) + INTERVAL '1 month' END),
      t.is_active, t.created_at, FALSE, NULL::text,
      t.provinsi_id::text, t.kabupaten_id::text
    FROM core.tenants t
    LEFT JOIN master.bidang_usaha bu ON bu.id = t.bidang_usaha_id
    LEFT JOIN LATERAL (
      SELECT ur.user_id FROM core.user_roles ur
      WHERE ur.tenant_id = t.id ORDER BY ur.user_id LIMIT 1
    ) owner ON TRUE

    UNION ALL

    SELECT
      'ADDON'::text, cam.id::text, COALESCE(c.owner_user_id, c.user_id),
      c.company_name, COALESCE(am.nama, am.kode, 'Add-on Company'),
      COALESCE(cam.subscription_billing_cycle, c.subscription_billing_cycle, ''),
      COALESCE(cam.subscription_started_at, cam.created_at, c.created_at),
      COALESCE(cam.subscription_amount, addon_price.final_price),
      COALESCE(cam.payment_due_at,
        CASE UPPER(COALESCE(cam.subscription_billing_cycle, c.subscription_billing_cycle))
          WHEN 'YEARLY' THEN COALESCE(cam.subscription_started_at, cam.created_at) + INTERVAL '1 year'
          WHEN 'MONTHLY' THEN COALESCE(cam.subscription_started_at, cam.created_at) + INTERVAL '1 month' END),
      cam.is_active AND c.is_active, cam.created_at,
      (cam.subscription_amount IS NULL AND addon_price.final_price IS NOT NULL),
      'Add-on · ' || c.company_name,
      c.provinsi_id::text,
      c.kabupaten_id::text
    FROM companies.company_addon_modules cam
    JOIN companies.company c ON c.id = cam.company_id
    JOIN master.addon_modules am ON am.id = cam.addon_module_id
    LEFT JOIN LATERAL (
      SELECT p.final_price FROM master.pricing_addon_modules p
      WHERE p.addon_module_id = cam.addon_module_id
        AND p.billing_cycle = COALESCE(cam.subscription_billing_cycle, c.subscription_billing_cycle)
        AND p.is_active = TRUE
      ORDER BY p.updated_at DESC LIMIT 1
    ) addon_price ON TRUE
  ), enriched AS (
    SELECT subscriptions.*,
      owner.nama AS owner_name, owner.email AS owner_email,
      CASE
        WHEN NOT is_active THEN 'INACTIVE'
        WHEN due_at IS NOT NULL AND due_at < NOW() THEN 'OVERDUE'
        WHEN due_at IS NOT NULL AND due_at <= NOW() + INTERVAL '30 days' THEN 'DUE_SOON'
        WHEN billing_cycle = '' AND amount IS NULL THEN 'UNBILLED'
        ELSE 'ACTIVE'
      END AS billing_status,
      CASE WHEN UPPER(billing_cycle) = 'YEARLY' THEN COALESCE(amount, 0) / 12
           WHEN UPPER(billing_cycle) = 'MONTHLY' THEN COALESCE(amount, 0)
           ELSE 0 END AS monthly_value
    FROM subscriptions
    LEFT JOIN core.users owner ON owner.id = subscriptions.user_id
  )
`;

@Injectable()
export class SystemBillingAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async listInvoices(filter: InvoiceFilter = {}, admin?: BillingAdminScope) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    const search = filter.search?.trim();
    if (search) {
      params.push(`%${search}%`);
      clauses.push(`(invoice_no ILIKE $${params.length} OR payer_name ILIKE $${params.length} OR payer_email ILIKE $${params.length})`);
    }
    const sourceType = String(filter.source_type ?? "").toUpperCase();
    if (["COMPANY_ONBOARDING", "TENANT_ONBOARDING", "COMPANY_RENEWAL", "UNIT_RENEWAL", "TENANT_RENEWAL", "ADDON_RENEWAL"].includes(sourceType)) {
      params.push(sourceType);
      clauses.push(`source_type = $${params.length}`);
    }
    const status = String(filter.status ?? "").toUpperCase();
    if (["PAID", "UNPAID", "OVERDUE", "FAILED", "CANCELLED"].includes(status)) {
      params.push(status);
      clauses.push(`billing_status = $${params.length}`);
    }
    appendRegionScope(clauses, params, admin);
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [items, summary] = await Promise.all([
      this.db.query(`WITH invoice_rows AS (${INVOICE_ROWS_SQL}) SELECT * FROM invoice_rows ${where} ORDER BY created_at DESC, invoice_no DESC`, params),
      this.db.query(`WITH invoice_rows AS (${INVOICE_ROWS_SQL})
        SELECT COUNT(*)::int AS invoice_count,
          COUNT(*) FILTER (WHERE billing_status = 'PAID')::int AS paid_count,
          COUNT(*) FILTER (WHERE billing_status IN ('UNPAID', 'OVERDUE'))::int AS unpaid_count,
          COUNT(*) FILTER (WHERE billing_status = 'OVERDUE')::int AS overdue_count,
          COALESCE(SUM(amount) FILTER (WHERE billing_status IN ('UNPAID', 'OVERDUE')), 0)::numeric AS outstanding_amount,
          COALESCE(SUM(amount) FILTER (WHERE billing_status = 'PAID' AND paid_at >= date_trunc('month', NOW())), 0)::numeric AS paid_this_month
        FROM invoice_rows ${where}`, params),
    ]);
    const totals = summary.rows[0] ?? {};
    return {
      data: items.rows,
      summary: {
        invoice_count: Number(totals.invoice_count ?? 0),
        paid_count: Number(totals.paid_count ?? 0),
        unpaid_count: Number(totals.unpaid_count ?? 0),
        overdue_count: Number(totals.overdue_count ?? 0),
        outstanding_amount: Number(totals.outstanding_amount ?? 0),
        paid_this_month: Number(totals.paid_this_month ?? 0),
      },
    };
  }

  async invoiceDetail(id: string, admin?: BillingAdminScope) {
    const params: unknown[] = [id];
    const scopeClauses: string[] = [];
    appendRegionScope(scopeClauses, params, admin);
    const scopeWhere = scopeClauses.length ? `AND ${scopeClauses.join(" AND ")}` : "";
    const result = await this.db.query(
      `WITH invoice_rows AS (${INVOICE_ROWS_SQL}) SELECT * FROM invoice_rows WHERE id = $1::uuid ${scopeWhere} LIMIT 1`,
      params,
    );
    const invoice = result.rows[0];
    if (!invoice) throw new NotFoundException("Invoice tidak ditemukan.");
    return invoice;
  }

  async invoiceSnapshot(id: string, admin?: BillingAdminScope) {
    const invoice = await this.invoiceDetail(id, admin);
    if (!invoice.invoice_available) throw new NotFoundException("Rincian invoice belum tersedia untuk tagihan ini.");
    return {
      invoice_no: invoice.invoice_no,
      source_type: invoice.source_type,
      payer_name: invoice.payer_name,
      payer_email: invoice.payer_email,
      company_data: invoice.company_data ?? {},
      tenant_data: invoice.tenant_data ?? {},
      unit_usaha_data: invoice.unit_usaha_data ?? {},
      pricing_data: invoice.pricing_data ?? {},
      issuer_data: invoice.issuer_data ?? {},
      subtotal: invoice.subtotal ?? invoice.amount,
      tax_amount: invoice.tax_amount ?? 0,
      total: invoice.total ?? invoice.amount,
      paid_at: invoice.snapshot_paid_at ?? invoice.paid_at,
      payment_status: invoice.invoice_status,
      payment_deadline_at: invoice.payment_deadline_at,
    };
  }

  async listSubscriptions(filter: SubscriptionFilter = {}, admin?: BillingAdminScope) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    const search = filter.search?.trim();
    if (search) {
      params.push(`%${search}%`);
      clauses.push(`(customer_name ILIKE $${params.length} OR item_name ILIKE $${params.length} OR parent_name ILIKE $${params.length} OR owner_name ILIKE $${params.length} OR owner_email ILIKE $${params.length})`);
    }
    const status = String(filter.status ?? "").toUpperCase();
    if (["ACTIVE", "INACTIVE", "DUE_SOON", "OVERDUE", "UNBILLED"].includes(status)) {
      params.push(status);
      clauses.push(`billing_status = $${params.length}`);
    }
    const entityType = String(filter.entity_type ?? "").toUpperCase();
    if (["COMPANY", "UNIT", "TENANT", "ADDON"].includes(entityType)) {
      params.push(entityType);
      clauses.push(`entity_type = $${params.length}`);
    }
    appendRegionScope(clauses, params, admin);
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const [items, summary] = await Promise.all([
      this.db.query(`${SUBSCRIPTION_ROWS_SQL} SELECT * FROM enriched ${where} ORDER BY is_active DESC, due_at ASC NULLS LAST, customer_name ASC`, params),
      this.db.query(`${SUBSCRIPTION_ROWS_SQL}
        SELECT COUNT(*)::int AS subscription_count,
          COUNT(*) FILTER (WHERE billing_status = 'ACTIVE')::int AS active_count,
          COUNT(*) FILTER (WHERE billing_status IN ('DUE_SOON', 'OVERDUE'))::int AS attention_count,
          COALESCE(SUM(monthly_value) FILTER (WHERE is_active), 0)::numeric AS monthly_recurring_value
        FROM enriched ${where}`, params),
    ]);
    const totals = summary.rows[0] ?? {};
    return {
      data: items.rows,
      summary: {
        subscription_count: Number(totals.subscription_count ?? 0),
        active_count: Number(totals.active_count ?? 0),
        attention_count: Number(totals.attention_count ?? 0),
        monthly_recurring_value: Number(totals.monthly_recurring_value ?? 0),
      },
    };
  }
}
