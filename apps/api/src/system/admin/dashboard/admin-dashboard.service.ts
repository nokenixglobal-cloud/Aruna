import { BadRequestException, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

type DashboardAdmin = {
  id?: string;
  isSuperAdmin?: boolean;
  admin_scope_level?: string;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
};

type DashboardRegionFilter = {
  provinsi_id?: string;
  kabupaten_id?: string;
};

@Injectable()
export class AdminDashboardService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private async resolveRegion(admin: DashboardAdmin, requested: DashboardRegionFilter) {
    const isSuperAdmin = admin?.isSuperAdmin === true;
    const hasGlobalScope = isSuperAdmin
      || String(admin?.admin_scope_level ?? "").trim().toUpperCase() === "GLOBAL";
    let provinceId = "";
    let kabupatenId = "";
    let scopeLevel = "GLOBAL";

    if (hasGlobalScope) {
      provinceId = String(requested.provinsi_id ?? "").trim();
      kabupatenId = String(requested.kabupaten_id ?? "").trim();
      if (kabupatenId) {
        const selected = await this.db.query(
          `SELECT id, provinsi_id FROM wilayah.kabupaten WHERE id::text = $1::text LIMIT 1`,
          [kabupatenId],
        );
        if (!selected.rows[0]) throw new BadRequestException("Kabupaten/kota tidak ditemukan.");
        if (provinceId && String(selected.rows[0].provinsi_id) !== provinceId) {
          throw new BadRequestException("Kabupaten/kota tidak berada di provinsi yang dipilih.");
        }
        provinceId = String(selected.rows[0].provinsi_id);
        scopeLevel = "KABUPATEN";
      } else if (provinceId) {
        scopeLevel = "PROVINCE";
      }
    } else {
      scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
      provinceId = String(admin?.admin_province_id ?? "").trim();
      kabupatenId = scopeLevel === "KABUPATEN" ? String(admin?.admin_kabupaten_id ?? "").trim() : "";
      if (!provinceId || (scopeLevel === "KABUPATEN" && !kabupatenId)) {
        throw new ForbiddenException("Penugasan wilayah admin belum lengkap.");
      }
    }

    const location = provinceId
      ? await this.db.query(
          `SELECT p.name AS provinsi_name, k.name AS kabupaten_name
           FROM wilayah.provinsi p
           LEFT JOIN wilayah.kabupaten k ON k.id::text = $2::text
           WHERE p.id::text = $1::text
           LIMIT 1`,
          [provinceId, kabupatenId || null],
        )
      : { rows: [] as any[] };
    if (provinceId && !location.rows[0]) throw new BadRequestException("Provinsi tidak ditemukan.");

    return {
      isSuperAdmin,
      hasGlobalScope,
      scopeLevel,
      provinceId: provinceId || null,
      kabupatenId: kabupatenId || null,
      provinceName: location.rows[0]?.provinsi_name ?? null,
      kabupatenName: location.rows[0]?.kabupaten_name ?? null,
    };
  }

  async getOverview(admin: DashboardAdmin, requested: DashboardRegionFilter = {}) {
    const region = await this.resolveRegion(admin, requested);
    const { provinceId, kabupatenId, isSuperAdmin } = region;
    const regionParams = [provinceId, kabupatenId];
    const onboardingParams = [provinceId, kabupatenId, isSuperAdmin];

    const scopedUsersSelect = `
      SELECT u.id, u.status_aktif, u.is_approved, u.created_at,
             COALESCE(primary_address.provinsi_id, up.provinsi_id, u.province_id)::text AS provinsi_id,
             COALESCE(primary_address.kabupaten_id, up.kabupaten_id)::text AS kabupaten_id
      FROM core.users u
      LEFT JOIN core.user_profiles up ON up.user_id = u.id
      LEFT JOIN LATERAL (
        SELECT ua.provinsi_id, ua.kabupaten_id
        FROM core.user_addresses ua
        WHERE ua.user_id = u.id AND ua.is_active = TRUE
        ORDER BY ua.is_primary DESC, ua.created_at DESC
        LIMIT 1
      ) primary_address ON TRUE`;
    const userRegionCte = `WITH scoped_users AS (${scopedUsersSelect})`;

    const scopedInvoicesCte = `
      WITH scoped_invoices AS (
        SELECT i.id, i.invoice_no, i.user_id, i.amount, i.status, i.created_at, i.paid_at,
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
        LEFT JOIN system.onboarding_invoice_snapshots s ON s.invoice_id = i.id
        LEFT JOIN LATERAL (
          SELECT r.provinsi_id, r.kabupaten_id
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
        LEFT JOIN (${scopedUsersSelect}) user_region
          ON user_region.id = i.user_id
      )`;

    const [users, businesses, onboarding, invoices, receipts, revenueTrend, userTrend, companyTypes, businessFields] = await Promise.all([
      this.db.query(`${userRegionCte}
        SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status_aktif = 1)::int AS active,
          COUNT(*) FILTER (WHERE status_aktif <> 1 OR status_aktif IS NULL)::int AS inactive,
          COUNT(*) FILTER (WHERE is_approved = FALSE)::int AS awaiting_approval
        FROM scoped_users
        WHERE ($1::text IS NULL OR provinsi_id = $1::text)
          AND ($2::text IS NULL OR kabupaten_id = $2::text)
      `, regionParams),
      this.db.query(`
        SELECT
          (SELECT COUNT(*)::int FROM core.tenants t
            WHERE ($1::text IS NULL OR t.provinsi_id = $1::text)
              AND ($2::text IS NULL OR t.kabupaten_id = $2::text)) AS tenant_count,
          (SELECT COUNT(*)::int FROM core.tenants t WHERE t.is_active = TRUE
            AND ($1::text IS NULL OR t.provinsi_id = $1::text)
            AND ($2::text IS NULL OR t.kabupaten_id = $2::text)) AS active_tenant_count,
          (SELECT COUNT(*)::int FROM companies.company c
            WHERE ($1::text IS NULL OR c.provinsi_id = $1::text)
              AND ($2::text IS NULL OR c.kabupaten_id = $2::text)) AS company_count,
          (SELECT COUNT(*)::int FROM companies.company c WHERE c.is_active = TRUE
            AND ($1::text IS NULL OR c.provinsi_id = $1::text)
            AND ($2::text IS NULL OR c.kabupaten_id = $2::text)) AS active_company_count,
          (SELECT COUNT(*)::int FROM companies.company_units cu
            JOIN companies.company c ON c.id = cu.company_id
            WHERE ($1::text IS NULL OR COALESCE(cu.provinsi_id, c.provinsi_id) = $1::text)
              AND ($2::text IS NULL OR COALESCE(cu.kabupaten_id, c.kabupaten_id) = $2::text)) AS unit_count,
          (SELECT COUNT(*)::int FROM companies.company_units cu
            JOIN companies.company c ON c.id = cu.company_id
            WHERE cu.is_active = TRUE AND c.is_active = TRUE
              AND ($1::text IS NULL OR COALESCE(cu.provinsi_id, c.provinsi_id) = $1::text)
              AND ($2::text IS NULL OR COALESCE(cu.kabupaten_id, c.kabupaten_id) = $2::text)) AS active_unit_count
      `, regionParams),
      this.db.query(`
        WITH company_waiting AS (
          SELECT a.entity_type, a.entity_id
          FROM companies.approvals a
          JOIN companies.setup_drafts d ON d.id = a.entity_id
          WHERE a.status = 'pending'
            AND a.entity_type IN ('setup_draft_verification', 'setup_draft')
            AND ($1::text IS NULL OR COALESCE(d.company_data->>'provinsi_id', d.company_data->>'provinceId') = $1::text)
            AND ($2::text IS NULL OR COALESCE(d.company_data->>'kabupaten_id', d.company_data->>'regencyId') = $2::text)
        ), company_counts AS (
          SELECT
            COUNT(DISTINCT entity_id) FILTER (WHERE entity_type = 'setup_draft_verification')::int AS company_verification,
            (COUNT(DISTINCT entity_id) FILTER (WHERE entity_type = 'setup_draft' AND $3::boolean))::int AS company_activation
          FROM company_waiting
        ), tenant_waiting AS (
          SELECT r.status
          FROM core.tenant_onboarding_requests r
          WHERE r.status IN ('WAITING_VERIFICATION', 'PENDING')
            AND ($1::text IS NULL OR r.provinsi_id = $1::text)
            AND ($2::text IS NULL OR r.kabupaten_id = $2::text)
        ), tenant_counts AS (
          SELECT
            COUNT(*) FILTER (WHERE status = 'WAITING_VERIFICATION')::int AS tenant_verification,
            (COUNT(*) FILTER (WHERE status = 'PENDING' AND $3::boolean))::int AS tenant_activation
          FROM tenant_waiting
        )
        SELECT
          company_counts.company_verification,
          company_counts.company_activation,
          tenant_counts.tenant_verification,
          tenant_counts.tenant_activation
        FROM company_counts CROSS JOIN tenant_counts
      `, onboardingParams),
      isSuperAdmin
        ? this.db.query(`${scopedInvoicesCte}
            SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'paid')::int AS paid,
              COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) = 'unpaid')::int AS unpaid,
              COALESCE(SUM(amount) FILTER (WHERE LOWER(COALESCE(status, '')) = 'unpaid'), 0)::numeric AS outstanding
            FROM scoped_invoices
            WHERE ($1::text IS NULL OR provinsi_id = $1::text)
              AND ($2::text IS NULL OR kabupaten_id = $2::text)
          `, regionParams)
        : Promise.resolve({ rows: [] as any[] }),
      isSuperAdmin
        ? this.db.query(`${scopedInvoicesCte}, scoped_receipts AS (
            SELECT l.id, l.posting_date, l.amount_in
            FROM finance.cash_ledger l
            JOIN system.system_company sc ON sc.id = l.company_id
            LEFT JOIN scoped_invoices si ON si.invoice_no = l.source_reference
              AND ($1::text IS NULL OR si.provinsi_id = $1::text)
              AND ($2::text IS NULL OR si.kabupaten_id = $2::text)
            WHERE l.tenant_id IS NULL AND l.amount_in > 0
              AND ($1::text IS NULL OR si.id IS NOT NULL)
          )
          SELECT COUNT(*)::int AS count,
            COALESCE(SUM(amount_in), 0)::numeric AS total,
            COALESCE(SUM(amount_in) FILTER (WHERE posting_date >= date_trunc('month', NOW())), 0)::numeric AS this_month
          FROM scoped_receipts
        `, regionParams)
        : Promise.resolve({ rows: [] as any[] }),
      isSuperAdmin
        ? this.db.query(`${scopedInvoicesCte}, months AS (
            SELECT generate_series(date_trunc('month', NOW()) - INTERVAL '5 months', date_trunc('month', NOW()), INTERVAL '1 month') AS month_start
          ), scoped_receipts AS (
            SELECT l.id, l.posting_date, l.amount_in
            FROM finance.cash_ledger l
            JOIN system.system_company sc ON sc.id = l.company_id
            LEFT JOIN scoped_invoices si ON si.invoice_no = l.source_reference
              AND ($1::text IS NULL OR si.provinsi_id = $1::text)
              AND ($2::text IS NULL OR si.kabupaten_id = $2::text)
            WHERE l.tenant_id IS NULL AND l.amount_in > 0
              AND ($1::text IS NULL OR si.id IS NOT NULL)
          )
          SELECT months.month_start, COALESCE(SUM(r.amount_in), 0)::numeric AS amount, COUNT(r.id)::int AS receipt_count
          FROM months
          LEFT JOIN scoped_receipts r ON r.posting_date >= months.month_start
            AND r.posting_date < months.month_start + INTERVAL '1 month'
          GROUP BY months.month_start ORDER BY months.month_start
        `, regionParams)
        : Promise.resolve({ rows: [] }),
      this.db.query(`${userRegionCte}, months AS (
          SELECT generate_series(date_trunc('month', NOW()) - INTERVAL '5 months', date_trunc('month', NOW()), INTERVAL '1 month') AS month_start
        )
        SELECT months.month_start, COUNT(u.id)::int AS user_count
        FROM months
        LEFT JOIN scoped_users u ON u.created_at >= months.month_start
          AND u.created_at < months.month_start + INTERVAL '1 month'
          AND ($1::text IS NULL OR u.provinsi_id = $1::text)
          AND ($2::text IS NULL OR u.kabupaten_id = $2::text)
        GROUP BY months.month_start ORDER BY months.month_start
      `, regionParams),
      this.db.query(`
        SELECT COALESCE(NULLIF(BTRIM(ct.nama), ''), NULLIF(BTRIM(c.company_type), ''), 'Belum ditentukan') AS name,
          COUNT(*)::int AS total
        FROM companies.company c
        LEFT JOIN settings.company_types ct ON ct.kode = c.company_type_kode
        WHERE ($1::text IS NULL OR c.provinsi_id = $1::text)
          AND ($2::text IS NULL OR c.kabupaten_id = $2::text)
        GROUP BY 1 ORDER BY total DESC, name ASC LIMIT 6
      `, regionParams),
      this.db.query(`
        SELECT COALESCE(NULLIF(BTRIM(bu.nama), ''), 'Belum ditentukan') AS name,
          COUNT(DISTINCT cu.unit_uuid)::int AS total
        FROM companies.company_units cu
        JOIN companies.company c ON c.id = cu.company_id
        LEFT JOIN master.bidang_usaha bu ON bu.id = cu.bidang_usaha_id
        WHERE cu.is_active = TRUE AND c.is_active = TRUE
          AND ($1::text IS NULL OR COALESCE(cu.provinsi_id, c.provinsi_id) = $1::text)
          AND ($2::text IS NULL OR COALESCE(cu.kabupaten_id, c.kabupaten_id) = $2::text)
        GROUP BY 1 ORDER BY total DESC, name ASC LIMIT 6
      `, regionParams),
    ]);

    const user = users.rows[0] ?? {};
    const business = businesses.rows[0] ?? {};
    const waiting = onboarding.rows[0] ?? {};
    const invoice = invoices.rows[0] ?? {};
    const receipt = receipts.rows[0] ?? {};
    const companyVerification = Number(waiting.company_verification ?? 0);
    const companyActivation = Number(waiting.company_activation ?? 0);
    const tenantVerification = Number(waiting.tenant_verification ?? 0);
    const tenantActivation = Number(waiting.tenant_activation ?? 0);

    return {
      generated_at: new Date().toISOString(),
      context: {
        is_super_admin: isSuperAdmin,
        scope_level: region.scopeLevel,
        provinsi_id: region.provinceId,
        provinsi_name: region.provinceName,
        kabupaten_id: region.kabupatenId,
        kabupaten_name: region.kabupatenName,
        can_filter_region: region.hasGlobalScope,
        financial_visible: isSuperAdmin,
      },
      users: {
        total: Number(user.total ?? 0),
        active: Number(user.active ?? 0),
        inactive: Number(user.inactive ?? 0),
        awaiting_approval: Number(user.awaiting_approval ?? 0),
      },
      businesses: {
        tenants: Number(business.tenant_count ?? 0),
        active_tenants: Number(business.active_tenant_count ?? 0),
        companies: Number(business.company_count ?? 0),
        active_companies: Number(business.active_company_count ?? 0),
        units: Number(business.unit_count ?? 0),
        active_units: Number(business.active_unit_count ?? 0),
      },
      onboarding: {
        waiting_total: companyVerification + companyActivation + tenantVerification + tenantActivation,
        waiting_companies: companyVerification + companyActivation,
        waiting_tenants: tenantVerification + tenantActivation,
        company_verification: companyVerification,
        company_activation: companyActivation,
        tenant_verification: tenantVerification,
        tenant_activation: tenantActivation,
      },
      billing: {
        invoice_total: Number(invoice.total ?? 0),
        paid_invoices: Number(invoice.paid ?? 0),
        unpaid_invoices: Number(invoice.unpaid ?? 0),
        outstanding_amount: Number(invoice.outstanding ?? 0),
        receipts_total: Number(receipt.total ?? 0),
        receipts_this_month: Number(receipt.this_month ?? 0),
        receipt_count: Number(receipt.count ?? 0),
      },
      revenue_trend: revenueTrend.rows.map((row) => ({
        month: row.month_start,
        amount: Number(row.amount ?? 0),
        receipt_count: Number(row.receipt_count ?? 0),
      })),
      user_trend: userTrend.rows.map((row) => ({ month: row.month_start, total: Number(row.user_count ?? 0) })),
      company_types: companyTypes.rows.map((row) => ({ name: row.name, total: Number(row.total ?? 0) })),
      business_fields: businessFields.rows.map((row) => ({ name: row.name, total: Number(row.total ?? 0) })),
    };
  }
}
