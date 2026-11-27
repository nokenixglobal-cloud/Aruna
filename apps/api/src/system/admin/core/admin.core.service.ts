// ====================================================
// apps\api\src\system\admin\core\admin.core.service.ts
// ====================================================

import {
  Inject,
  Injectable,
  BadRequestException,
  ConflictException,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";

import { Pool, PoolClient } from "pg";
import * as argon2 from "argon2";
import { randomBytes } from "crypto";
import { unlink } from "fs/promises";
import * as path from "path";
import { PasswordLinkService, type PasswordLinkPurpose } from "../../auth/auth-user/password-link.service";

@Injectable()
export class AdminCoreService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AdminCoreService.name);
  private purgeTimer: NodeJS.Timeout | null = null;
  private purgeStartupTimer: NodeJS.Timeout | null = null;

  constructor(
    @Inject("PG_POOL")
    private readonly db: Pool,
    private readonly passwordLinks: PasswordLinkService,
  ) {}

  private async sendAdminPasswordSetupLink(
    userId: string,
    email: string,
    name: string,
    purpose: PasswordLinkPurpose,
  ): Promise<{
    sent: boolean;
    developmentLink?: string;
    error?: string;
  }> {
    try {
      const delivery = await this.passwordLinks.createAndSend(userId, email, name, purpose);
      return {
        sent: delivery.delivered,
        ...("developmentLink" in delivery && delivery.developmentLink
          ? { developmentLink: delivery.developmentLink }
          : {}),
      };
    } catch (error) {
      this.logger.error(
        `[ADMIN PASSWORD SETUP EMAIL] Gagal mengirim tautan untuk ${email}`,
        error instanceof Error ? error.stack : undefined,
      );
      return {
        sent: false,
        error: "Akun tersimpan, tetapi tautan password gagal dikirim. Gunakan aksi kirim ulang tautan.",
      };
    }
  }

  onModuleInit() {
    // Run once shortly after startup, then once a day. The database advisory
    // lock prevents duplicate cleanup when the API runs in multiple processes.
    this.purgeStartupTimer = setTimeout(() => {
      void this.purgeExpiredTenantCompanies();
    }, 15_000);
    this.purgeStartupTimer.unref?.();

    this.purgeTimer = setInterval(() => {
      void this.purgeExpiredTenantCompanies();
    }, 24 * 60 * 60 * 1000);
    this.purgeTimer.unref?.();
  }

  onModuleDestroy() {
    if (this.purgeStartupTimer) clearTimeout(this.purgeStartupTimer);
    if (this.purgeTimer) clearInterval(this.purgeTimer);
  }

  // =====================================================================
  // 1. STATS
  // =====================================================================
  async getStats() {
    const totalUsers = await this.db.query(
      `SELECT COUNT(*) FROM core.users`,
    );

    const waiting = await this.db.query(
      `SELECT COUNT(*) FROM core.users WHERE is_approved = false`,
    );

    const active = await this.db.query(
      `SELECT COUNT(*) FROM core.users WHERE status_aktif = 1`,
    );

    const units = await this.db.query(
      `SELECT COUNT(*) FROM companies.company_units`,
    );

    const payments = await this.db.query(
      `SELECT COALESCE(SUM(deposit_amount),0) AS total FROM core.users`,
    );

    const totalAset = await this.db.query(
      `SELECT COUNT(*) FROM assets.company_assets`,
    );

    const totalTrans = await this.db.query(
      `SELECT COUNT(*) FROM sales.transactions`,
    );

    const companyForms = await this.db.query(`
      SELECT
        company_type AS kode,
        COUNT(*) AS total
      FROM companies.company
      GROUP BY company_type
    `);

    const businessFields = await this.db.query(`
      SELECT
        bu.nama AS kode,
        COUNT(DISTINCT cs.unit_uuid) AS total
      FROM companies.company_sectors cs
      JOIN master.bidang_usaha bu
        ON bu.id = cs.bidang_usaha_id
      GROUP BY bu.nama
      ORDER BY total DESC
    `);

    return {
      total_users: Number(totalUsers.rows[0].count),
      waiting_approval: Number(waiting.rows[0].count),
      active_users: Number(active.rows[0].count),
      total_unit_usaha: Number(units.rows[0].count),
      total_payments: Number(payments.rows[0].total),
      total_aset: Number(totalAset.rows[0].count),
      total_transactions: Number(totalTrans.rows[0].count),
      companyForms: companyForms.rows || [],
      businessFields: businessFields.rows || [],
    };
  }

  // =====================================================================
  // 2. GET USERS
  // =====================================================================
  async getUsers() {
    const q = await this.db.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.role,
        u.status_aktif,
        u.is_approved,
        u.deposit_amount,
        u.va_number,
        u.va_bank,
        u.has_paid,
        u.status_setup,

        (
          SELECT (t.created_at + INTERVAL '1 year')
          FROM sales.transactions t
          WHERE t.user_id = u.id
          ORDER BY t.created_at DESC
          LIMIT 1
        ) AS next_due_date,

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'id', cu.unit_uuid,
              'name', cu.unit_uuid,
              'alamat', NULL
            )
          ) FILTER (WHERE cu.unit_uuid IS NOT NULL),
          '[]'
        ) AS units

      FROM core.users u
      LEFT JOIN companies.company_units cu
        ON cu.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 3. WAITING APPROVALS
  // =====================================================================
  async getWaitingApprovals() {
    const q = await this.db.query(`
      SELECT
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.deposit_amount,
        u.status_setup,
        u.has_paid,
        u.is_approved,
        u.created_at AS tanggal_daftar,
        u.updated_at AS tanggal_bayar,

        COUNT(DISTINCT cu.unit_uuid) AS jumlah_unit,

        COALESCE(
          STRING_AGG(DISTINCT bu.nama, ', '),
          'Belum ditentukan'
        ) AS bidang_usaha

      FROM core.users u

      LEFT JOIN companies.company c
        ON c.id = u.company_id

      LEFT JOIN companies.company_units cu
        ON cu.company_id = c.id

      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid

      LEFT JOIN master.bidang_usaha bu
        ON bu.id = cs.bidang_usaha_id

      WHERE
        u.is_approved = false
        AND u.status_setup = 'waiting_approval'

      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 4. DETAIL USER
  // =====================================================================
  async getUserDetail(id: string) {
    const q = await this.db.query(
      `SELECT * FROM core.users WHERE id = $1::uuid`,
      [id],
    );

    return q.rows[0];
  }

  // =====================================================================
  // 5. DETAIL USER FULL
  // =====================================================================
  async getUserDetailFull(id: string) {
    const userQ = await this.db.query(
      `
      SELECT
        id,
        nama,
        email,
        no_hp,
        deposit_amount,
        va_number,
        va_bank,
        status_setup,
        has_paid,
        is_approved
      FROM core.users
      WHERE id = $1::uuid
      `,
      [id],
    );

    const user = userQ.rows[0];

    if (!user) {
      return null;
    }

    const companyQ = await this.db.query(
      `
      SELECT *
      FROM companies.company
      WHERE id = (
        SELECT company_id
        FROM core.users
        WHERE id = $1::uuid
      )
      `,
      [id],
    );

    const unitQ = await this.db.query(
      `
      SELECT
        cu.unit_uuid,
        cu.unit_name,
        cu.unit_address,
        cu.unit_logo,

        COALESCE(
          ARRAY_AGG(bu.nama)
          FILTER (WHERE bu.nama IS NOT NULL),
          '{}'
        ) AS bidang_usaha

      FROM companies.company_units cu

      LEFT JOIN companies.company_sectors cs
        ON cs.unit_uuid = cu.unit_uuid

      LEFT JOIN master.bidang_usaha bu
        ON bu.id = cs.bidang_usaha_id

      WHERE cu.user_id = $1::uuid

      GROUP BY
        cu.unit_uuid,
        cu.unit_name,
        cu.unit_address,
        cu.unit_logo
      `,
      [id],
    );

    const txQ = await this.db.query(
      `
      SELECT *
      FROM sales.transactions
      WHERE user_id = $1::uuid
      ORDER BY created_at DESC
      `,
      [id],
    );

    return {
      ...user,
      company: companyQ.rows[0] || null,
      units: unitQ.rows || [],
      transactions: txQ.rows || [],
    };
  }

  // =====================================================================
  // 6. APPROVE USER
  // =====================================================================
  async approveUser(userId: string) {
    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

      const userQ = await client.query(
        `
        SELECT id, company_id
        FROM core.users
        WHERE id = $1::uuid
        `,
        [userId],
      );

      const user = userQ.rows[0];

      if (!user || !user.company_id) {
        throw new BadRequestException(
          "Company user tidak ditemukan",
        );
      }

      await client.query(
        `
        UPDATE core.users
        SET
          is_approved = true,
          role = 'owner'
        WHERE id = $1::uuid
        `,
        [userId],
      );

      await client.query(
        `
        UPDATE companies.company
        SET owner_user_id = $1::uuid
        WHERE id = $2::uuid
        `,
        [userId, user.company_id],
      );

      await client.query("COMMIT");

      return {
        message: "User approved & owner assigned",
      };
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  // =====================================================================
  // 7. DELETE USER
  // =====================================================================
  async deleteUser(id: string) {
    await this.db.query(
      `DELETE FROM core.users WHERE id = $1::uuid`,
      [id],
    );

    return {
      message: "User deleted",
    };
  }

  // =====================================================================
  // 8. LIST UNIT USAHA
  // =====================================================================
  async getUnits(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const q = await this.db.query(`
      SELECT
        cu.unit_uuid AS id,
        cu.unit_name AS nama_unit,
        cu.unit_address AS alamat_unit,
        cu.unit_logo AS logo_unit,
        cu.created_at,
        cu.is_active AS unit_is_active,
        cu.deactivated_at AS unit_deactivated_at,
        c.is_active AS company_is_active,
        c.id AS company_id,
        COALESCE(cu.provinsi_id, c.provinsi_id) AS provinsi_id,
        COALESCE(cu.kabupaten_id, c.kabupaten_id) AS kabupaten_id,
        province.name AS provinsi,
        regency.name AS kabupaten,
        TRIM(CONCAT(c.company_type_kode, '. ', c.company_name)) AS nama_perusahaan,
        COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle) AS subscription_billing_cycle,
        COALESCE(cu.subscription_started_at, cu.created_at) AS subscription_started_at,
        COALESCE(cu.subscription_amount, unit_pricing.final_price) AS subscription_amount,
        (cu.subscription_amount IS NULL AND unit_pricing.final_price IS NOT NULL) AS amount_from_current_price,
        COALESCE(
          cu.payment_due_at,
          CASE UPPER(COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle))
            WHEN 'YEARLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 year'
            WHEN 'MONTHLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 month'
            ELSE NULL
          END
        ) AS payment_due_at,
        (cu.is_active = FALSE AND cu.deactivated_at IS NOT NULL AND cu.deactivated_at <= NOW() - (
          SELECT inactive_unit_retention_months * INTERVAL '1 month'
          FROM system.onboarding_settings WHERE id = 1
        )) AS deletion_eligible,

        COALESCE(
          (
            SELECT STRING_AGG(
              bu.nama,
              ', '
            )
            FROM companies.company_sectors cs
            LEFT JOIN master.bidang_usaha bu
              ON bu.id = cs.bidang_usaha_id
            WHERE cs.unit_uuid = cu.unit_uuid
          ),
          '-'
        ) AS bidang_usaha,

        CASE
          WHEN u.is_approved = false
            THEN 'Menunggu Approval'
          WHEN c.is_active = false OR cu.is_active = false
            THEN 'Tidak Aktif'
          ELSE 'Aktif'
        END AS status

      FROM companies.company_units cu

      LEFT JOIN companies.company c
        ON c.id = cu.company_id

      LEFT JOIN core.users u
        ON u.id = cu.user_id

      LEFT JOIN wilayah.provinsi province
        ON province.id = COALESCE(cu.provinsi_id, c.provinsi_id)

      LEFT JOIN wilayah.kabupaten regency
        ON regency.id = COALESCE(cu.kabupaten_id, c.kabupaten_id)

      LEFT JOIN LATERAL (
        SELECT pricing.final_price
        FROM master.pricing_bidang_usaha pricing
        WHERE pricing.bidang_usaha_id = cu.bidang_usaha_id
          AND pricing.billing_cycle = COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle)
          AND pricing.is_active = TRUE
        ORDER BY pricing.updated_at DESC
        LIMIT 1
      ) unit_pricing ON TRUE

      WHERE $1::boolean
        OR ($2::text = 'PROVINCE' AND COALESCE(cu.provinsi_id, c.provinsi_id) = $3::text)
        OR ($2::text = 'KABUPATEN'
          AND COALESCE(cu.provinsi_id, c.provinsi_id) = $3::text
          AND COALESCE(cu.kabupaten_id, c.kabupaten_id) = $4::text)
      ORDER BY cu.created_at DESC
    `, [hasGlobalScope, scopeLevel, provinceId, kabupatenId]);

    return q.rows;
  }

  async getUnitKabupatenOptions(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const result = await this.db.query(
      `SELECT id, name
       FROM wilayah.kabupaten
       WHERE $1::boolean
         OR ($2::text = 'PROVINCE' AND provinsi_id = $3::text)
         OR ($2::text = 'KABUPATEN' AND provinsi_id = $3::text AND id = $4::text)
       ORDER BY name ASC`,
      [hasGlobalScope, scopeLevel, provinceId, kabupatenId],
    );
    return result.rows;
  }

  // =====================================================================
  // 9. LIST TENANT COMPANY
  // =====================================================================
  async getTenantCompanies(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const q = await this.db.query(`
      SELECT
        c.id,
        c.user_id AS owner_user_id,

        TRIM(
          CONCAT(
            c.company_type,
            ' ',
            c.company_name
          )
        ) AS nama_perusahaan,

        c.company_address AS alamat_perusahaan,
        c.company_email AS email_perusahaan,
        c.no_telp AS telepon_perusahaan,
        c.company_logo,
        c.tagline,
        c.subscription_billing_cycle,
        COALESCE(c.subscription_started_at, c.created_at) AS subscription_started_at,
        COALESCE(c.subscription_amount, company_pricing.final_price) AS subscription_amount,
        (c.subscription_amount IS NULL AND company_pricing.final_price IS NOT NULL) AS amount_from_current_price,
        COALESCE(
          c.payment_due_at,
          CASE UPPER(c.subscription_billing_cycle)
            WHEN 'YEARLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 year'
            WHEN 'MONTHLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 month'
            ELSE NULL
          END
        ) AS payment_due_at,
        c.is_active,
        c.deactivated_at,
        c.provinsi_id,
        c.kabupaten_id,
        p.name AS provinsi,
        k.name AS kabupaten,
        u.email AS email_pemilik,
        u.no_hp AS no_hp_pemilik,
        u.is_approved,
        u.status_aktif,
        c.created_at,

        COUNT(DISTINCT cu.unit_uuid) AS jumlah_unit,
        COUNT(DISTINCT cu.unit_uuid) FILTER (WHERE cu.is_active = TRUE) AS jumlah_unit_aktif,
        COALESCE((
          c.is_active = FALSE
          AND c.deactivated_at IS NOT NULL
          AND EXISTS (
            SELECT 1
            FROM system.onboarding_settings retention
            WHERE retention.id = 1
              AND retention.inactive_company_retention_months IS NOT NULL
              AND c.deactivated_at <= NOW() - (retention.inactive_company_retention_months * INTERVAL '1 month')
              AND NOT EXISTS (
                SELECT 1
                FROM companies.company_units pending_unit
                WHERE pending_unit.company_id = c.id
                  AND (
                    pending_unit.is_active = TRUE
                    OR pending_unit.deactivated_at IS NULL
                    OR retention.inactive_unit_retention_months IS NULL
                    OR pending_unit.deactivated_at > NOW() - (retention.inactive_unit_retention_months * INTERVAL '1 month')
                  )
              )
          )
        ), FALSE) AS deletion_eligible,

        COALESCE(
          (
            SELECT STRING_AGG(
              DISTINCT bu.nama,
              ', '
            )
            FROM companies.company_units u2
            JOIN companies.company_sectors cs
              ON cs.unit_uuid = u2.unit_uuid
            LEFT JOIN master.bidang_usaha bu
              ON bu.id = cs.bidang_usaha_id
            WHERE u2.company_id = c.id
          ),
          '-'
        ) AS bidang_usaha,

        CASE
          WHEN u.is_approved = false
            THEN 'Menunggu Approval'

          WHEN c.is_active = false
            THEN 'Tidak Aktif'

          ELSE 'Aktif'
        END AS status

      FROM companies.company c

      LEFT JOIN companies.company_units cu
        ON cu.company_id = c.id

      LEFT JOIN core.users u
        ON u.id = c.user_id

      LEFT JOIN wilayah.provinsi p
        ON p.id = c.provinsi_id

      LEFT JOIN wilayah.kabupaten k
        ON k.id = c.kabupaten_id

      LEFT JOIN settings.company_types company_type_config
        ON company_type_config.kode = c.company_type_kode

      LEFT JOIN LATERAL (
        SELECT p.final_price
        FROM master.pricing_company_types p
        WHERE p.company_type_id = company_type_config.id
          AND p.billing_cycle = c.subscription_billing_cycle
          AND p.is_active = TRUE
        ORDER BY p.updated_at DESC
        LIMIT 1
      ) company_pricing ON TRUE

      WHERE $1::boolean
        OR ($2::text = 'PROVINCE' AND c.provinsi_id = $3::text)
        OR ($2::text = 'KABUPATEN' AND c.provinsi_id = $3::text AND c.kabupaten_id = $4::text)

      GROUP BY
        c.id,
        c.company_type,
        c.company_name,
        c.company_address,
        c.company_email,
        c.no_telp,
        c.company_logo,
        c.tagline,
        c.subscription_billing_cycle,
        c.subscription_started_at,
        c.subscription_amount,
        c.payment_due_at,
        company_type_config.id,
        company_pricing.final_price,
        c.is_active,
        c.deactivated_at,
        c.provinsi_id,
        c.kabupaten_id,
        p.name,
        k.name,
        u.email,
        u.no_hp,
        u.is_approved,
        u.status_aktif,
        c.created_at,
        c.user_id

      ORDER BY c.created_at DESC
    `, [hasGlobalScope, scopeLevel, provinceId, kabupatenId]);

    return q.rows;
  }

  async getTenantCompanyKabupatenOptions(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();

    const result = await this.db.query(
      `
        SELECT id, name
        FROM wilayah.kabupaten
        WHERE $1::boolean
          OR ($2::text = 'PROVINCE' AND provinsi_id = $3::text)
          OR ($2::text = 'KABUPATEN' AND provinsi_id = $3::text AND id = $4::text)
        ORDER BY name ASC
      `,
      [hasGlobalScope, scopeLevel, provinceId, kabupatenId],
    );

    return result.rows;
  }

  async getTenantCompanyDetail(id: string, admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const companyResult = await this.db.query(
      `
        SELECT
          c.id,
          c.user_id AS owner_user_id,
          c.company_type,
          c.company_name,
          c.tagline,
          c.company_type_kode,
          c.company_address,
          c.postal_code,
          c.company_email,
          c.no_telp,
          c.company_logo,
          c.provinsi_id,
          c.kabupaten_id,
          c.subscription_billing_cycle,
          COALESCE(c.subscription_started_at, c.created_at) AS subscription_started_at,
          COALESCE(c.subscription_amount, company_pricing.final_price) AS subscription_amount,
          (c.subscription_amount IS NULL AND company_pricing.final_price IS NOT NULL) AS amount_from_current_price,
          COALESCE(
            c.payment_due_at,
            CASE UPPER(c.subscription_billing_cycle)
              WHEN 'YEARLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 year'
              WHEN 'MONTHLY' THEN COALESCE(c.subscription_started_at, c.created_at) + INTERVAL '1 month'
              ELSE NULL
            END
          ) AS payment_due_at,
          c.kecamatan_id,
          c.desa_id,
          p.name AS provinsi,
          k.name AS kabupaten,
          kc.name AS kecamatan,
          d.name AS desa,
          u.nama AS nama_pemilik,
          u.email AS email_pemilik,
          u.no_hp AS no_hp_pemilik,
          u.is_approved,
          u.status_aktif,
          c.created_at,
          c.is_active,
          c.deactivated_at,
          CASE
            WHEN u.is_approved = false THEN 'Menunggu Approval'
            WHEN c.is_active = false THEN 'Tidak Aktif'
            ELSE 'Aktif'
          END AS status
        FROM companies.company c
        LEFT JOIN core.users u ON u.id = c.user_id
        LEFT JOIN wilayah.provinsi p ON p.id = c.provinsi_id
        LEFT JOIN wilayah.kabupaten k ON k.id = c.kabupaten_id
        LEFT JOIN wilayah.kecamatan kc ON kc.id = c.kecamatan_id
        LEFT JOIN wilayah.desa d ON d.id = c.desa_id
        LEFT JOIN settings.company_types company_type_config ON company_type_config.kode = c.company_type_kode
        LEFT JOIN LATERAL (
          SELECT p.final_price
          FROM master.pricing_company_types p
          WHERE p.company_type_id = company_type_config.id
            AND p.billing_cycle = c.subscription_billing_cycle
            AND p.is_active = TRUE
          ORDER BY p.updated_at DESC
          LIMIT 1
        ) company_pricing ON TRUE
        WHERE c.id = $1::uuid
          AND (
            $2::boolean
            OR ($3::text = 'PROVINCE' AND c.provinsi_id = $4::text)
            OR ($3::text = 'KABUPATEN' AND c.provinsi_id = $4::text AND c.kabupaten_id = $5::text)
          )
        LIMIT 1
      `,
      [id, hasGlobalScope, scopeLevel, provinceId, kabupatenId],
    );

    const company = companyResult.rows[0];
    if (!company) return null;

    const unitsResult = await this.db.query(
      `
        SELECT
          cu.unit_uuid AS id,
          cu.unit_name AS nama,
          cu.unit_address AS alamat,
          cu.bidang_usaha_id,
          cu.is_active,
          cu.deactivated_at,
          cu.company_deactivated_at,
          cu.subscription_billing_cycle,
          COALESCE(cu.subscription_started_at, cu.created_at) AS subscription_started_at,
          COALESCE(cu.subscription_amount, unit_pricing.final_price) AS subscription_amount,
          (cu.subscription_amount IS NULL AND unit_pricing.final_price IS NOT NULL) AS amount_from_current_price,
          COALESCE(
            cu.payment_due_at,
            CASE UPPER(cu.subscription_billing_cycle)
              WHEN 'YEARLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 year'
              WHEN 'MONTHLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 month'
              ELSE NULL
            END
          ) AS payment_due_at,
          COALESCE(unit_bu.nama, STRING_AGG(DISTINCT sector_bu.nama, ', ' ORDER BY sector_bu.nama), '') AS bidang_usaha
        FROM companies.company_units cu
        LEFT JOIN companies.company_sectors cs ON cs.unit_uuid = cu.unit_uuid
        LEFT JOIN master.bidang_usaha sector_bu ON sector_bu.id = cs.bidang_usaha_id
        LEFT JOIN master.bidang_usaha unit_bu ON unit_bu.id = cu.bidang_usaha_id
        LEFT JOIN LATERAL (
          SELECT pricing.final_price
          FROM master.pricing_bidang_usaha pricing
          WHERE pricing.bidang_usaha_id = cu.bidang_usaha_id
            AND pricing.billing_cycle = cu.subscription_billing_cycle
            AND pricing.is_active = TRUE
          ORDER BY pricing.updated_at DESC
          LIMIT 1
        ) unit_pricing ON TRUE
        WHERE cu.company_id = $1::uuid
        GROUP BY cu.unit_uuid, cu.unit_name, cu.unit_address, cu.is_active,
                 cu.deactivated_at, cu.company_deactivated_at,
                 cu.subscription_billing_cycle, cu.subscription_started_at,
                 cu.subscription_amount, unit_pricing.final_price,
                 cu.payment_due_at, cu.created_at, cu.bidang_usaha_id, unit_bu.nama
        ORDER BY cu.unit_name
      `,
      [id],
    );

    return { ...company, units: unitsResult.rows };
  }

  async setTenantCompanyStatus(id: string, isActive: boolean) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const companyResult = await client.query(
        `SELECT c.user_id, c.is_active, u.is_approved FROM companies.company c JOIN core.users u ON u.id = c.user_id WHERE c.id = $1::uuid FOR UPDATE OF c, u`,
        [id],
      );
      const company = companyResult.rows[0];
      if (!company) throw new BadRequestException("Tenant company tidak ditemukan.");
      if (!company.is_approved) {
        throw new BadRequestException("Tenant company yang belum disetujui tidak dapat diaktifkan atau dinonaktifkan dari daftar ini.");
      }

      await client.query(
        `UPDATE companies.company
         SET is_active = $2,
             deactivated_at = CASE WHEN $2::boolean THEN NULL ELSE COALESCE(deactivated_at, NOW()) END,
             updated_at = NOW()
         WHERE id = $1::uuid`,
        [id, isActive],
      );

      // Database lifecycle trigger synchronizes units affected by this
      // company transition, while leaving independently inactive units alone.

      // A company lifecycle change must not disable the person's global
      // marketplace/buyer account.
      await client.query(
        `UPDATE core.users SET status_aktif = 1, updated_at = NOW() WHERE id = $1::uuid AND is_approved = TRUE`,
        [company.user_id],
      );

      const lifecycle = await client.query(
        `SELECT is_active, deactivated_at FROM companies.company WHERE id = $1::uuid`,
        [id],
      );
      await client.query("COMMIT");
      return {
        id,
        is_active: Boolean(lifecycle.rows[0]?.is_active),
        deactivated_at: lifecycle.rows[0]?.deactivated_at ?? null,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async setCompanyUnitStatus(unitUuid: string, isActive: boolean) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const current = await client.query(
        `SELECT cu.unit_uuid, cu.company_id, cu.is_active, cu.deactivated_at,
                c.is_active AS company_is_active
         FROM companies.company_units cu
         JOIN companies.company c ON c.id = cu.company_id
         WHERE cu.unit_uuid = $1::uuid
         FOR UPDATE OF cu, c`,
        [unitUuid],
      );
      const unit = current.rows[0];
      if (!unit) throw new BadRequestException("Unit usaha tidak ditemukan.");
      if (isActive && !unit.company_is_active) {
        throw new ConflictException("Unit usaha tidak dapat diaktifkan karena Company sedang tidak aktif.");
      }
      if (!unit.company_is_active && !isActive) {
        await client.query("COMMIT");
        return {
          unit_uuid: unit.unit_uuid,
          company_id: unit.company_id,
          is_active: false,
          deactivated_at: unit.deactivated_at,
        };
      }

      const updated = await client.query(
        `UPDATE companies.company_units
         SET is_active = $2,
             deactivated_at = CASE WHEN $2::boolean THEN NULL ELSE COALESCE(deactivated_at, NOW()) END,
             company_deactivated_at = NULL,
             updated_at = NOW()
         WHERE unit_uuid = $1::uuid
         RETURNING unit_uuid, company_id, is_active, deactivated_at`,
        [unitUuid, isActive],
      );
      await client.query("COMMIT");
      return updated.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      if ((error as { code?: string })?.code === "23514") {
        throw new ConflictException("Unit usaha hanya dapat aktif jika Company aktif.");
      }
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Permanently removes an inactive company after the configured retention
   * period. Company/unit-owned rows are deleted first; FK cascades remove
   * dependent records that do not carry a direct company/unit key. Owner and
   * employee accounts are retained as global BUYER accounts.
   */
  async deleteTenantCompany(id: string, automatic = false, transactionClient?: PoolClient) {
    const ownsClient = !transactionClient;
    const client = transactionClient ?? await this.db.connect();
    try {
      await client.query("BEGIN");
      const companyResult = await client.query(
        `SELECT id, is_active, deactivated_at, company_logo
         FROM companies.company
         WHERE id = $1::uuid
         FOR UPDATE`,
        [id],
      );
      const company = companyResult.rows[0];
      if (!company) throw new BadRequestException("Company tidak ditemukan.");
      if (company.is_active) {
        throw new ConflictException("Company harus dinonaktifkan sebelum dapat dihapus permanen.");
      }
      if (!company.deactivated_at) {
        throw new ConflictException("Tanggal nonaktif company belum tercatat; penghapusan permanen belum dapat diproses.");
      }

      const retentionResult = await client.query(
        `SELECT inactive_company_retention_months FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
      );
      const retentionMonths = Number(retentionResult.rows[0]?.inactive_company_retention_months);
      if (!Number.isInteger(retentionMonths) || retentionMonths < 1) {
        throw new ConflictException("Atur masa retensi company tidak aktif di Konfigurasi Sistem sebelum menghapus company.");
      }
      const eligible = await client.query(
        `SELECT $1::timestamp <= NOW() - ($2::integer * INTERVAL '1 month') AS eligible`,
        [company.deactivated_at, retentionMonths],
      );
      if (!eligible.rows[0]?.eligible) {
        throw new ConflictException(`Company baru dapat dihapus setelah tidak aktif selama ${retentionMonths} bulan.`);
      }

      const activeUnits = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM companies.company_units
         WHERE company_id = $1::uuid AND is_active = TRUE`,
        [id],
      );
      if (Number(activeUnits.rows[0]?.total) > 0) {
        throw new ConflictException("Semua unit usaha harus nonaktif sebelum data company dihapus.");
      }

      const units = await client.query(
        `SELECT * FROM companies.company_units WHERE company_id = $1::uuid FOR UPDATE`,
        [id],
      );
      if (units.rows.length) {
        const unitRetentionResult = await client.query(
          `SELECT inactive_unit_retention_months FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
        );
        const unitRetentionMonths = Number(unitRetentionResult.rows[0]?.inactive_unit_retention_months);
        if (!Number.isInteger(unitRetentionMonths) || unitRetentionMonths < 1) {
          throw new ConflictException("Atur masa retensi unit usaha sebelum menghapus Company yang masih memiliki unit.");
        }
        for (const unit of units.rows) {
          if (!unit.deactivated_at) {
            throw new ConflictException("Masa retensi Company menunggu pencatatan tanggal nonaktif seluruh unit usaha.");
          }
          const unitEligible = await client.query(
            `SELECT $1::timestamp <= NOW() - ($2::integer * INTERVAL '1 month') AS eligible`,
            [unit.deactivated_at, unitRetentionMonths],
          );
          if (!unitEligible.rows[0]?.eligible) {
            throw new ConflictException(`Company masih memiliki unit yang belum memenuhi retensi ${unitRetentionMonths} bulan. Unit akan dipurge sesuai masa retensinya sendiri.`);
          }
        }
      }
      const unitIds = units.rows.map((row: { unit_uuid: string }) => String(row.unit_uuid));
      const filesToRemove = new Set<string>();
      this.collectCompanyFileReferences(company, filesToRemove);
      for (const unit of units.rows) this.collectCompanyFileReferences(unit, filesToRemove);

      // Remove rows that are directly scoped to this company or its units.
      // Identifiers come only from PostgreSQL catalog metadata and are quoted
      // before being interpolated. core.users is deliberately retained.
      const scopedTables = await client.query(`
        SELECT table_schema, table_name,
               BOOL_OR(column_name = 'company_id') AS has_company_id,
               BOOL_OR(column_name = 'unit_uuid') AS has_unit_uuid
        FROM information_schema.columns
        JOIN information_schema.tables USING (table_schema, table_name)
        WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
          AND table_schema NOT LIKE 'pg_%'
          AND table_type = 'BASE TABLE'
          AND column_name IN ('company_id', 'unit_uuid')
          AND data_type IN ('uuid', 'character varying', 'text', 'character')
        GROUP BY table_schema, table_name
        ORDER BY table_schema, table_name
      `);

      for (const table of scopedTables.rows) {
        if (table.table_schema === "core" && table.table_name === "users") continue;
        if (table.table_schema === "companies" && table.table_name === "company") continue;

        const quote = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
        const predicates: string[] = [];
        const values: unknown[] = [];
        if (table.has_company_id) {
          values.push(id);
          predicates.push(`${quote("company_id")}::text = $${values.length}::text`);
        }
        if (table.has_unit_uuid && unitIds.length) {
          values.push(unitIds);
          predicates.push(`${quote("unit_uuid")}::text = ANY($${values.length}::text[])`);
        }
        if (predicates.length) {
          const scopedRows = await client.query(
            `SELECT * FROM ${quote(table.table_schema)}.${quote(table.table_name)} WHERE ${predicates.join(" OR ")}`,
            values,
          );
          for (const row of scopedRows.rows) this.collectCompanyFileReferences(row, filesToRemove);
          await client.query(
            `DELETE FROM ${quote(table.table_schema)}.${quote(table.table_name)} WHERE ${predicates.join(" OR ")}`,
            values,
          );
        }
      }

      // Keep all global user accounts and their BUYER role/login. Only detach
      // company context; do not alter status_aktif or any role assignments.
      await client.query(
        `UPDATE core.users SET company_id = NULL, status_aktif = 1, updated_at = NOW() WHERE company_id = $1::uuid`,
        [id],
      );
      await client.query(`DELETE FROM companies.company WHERE id = $1::uuid`, [id]);
      await client.query("COMMIT");
      await this.removeCompanyFiles(filesToRemove);
      return { id, deleted: true, automatic };
    } catch (error) {
      await client.query("ROLLBACK");
      if (automatic) {
        this.logger.error(`Purge company ${id} gagal; data dipertahankan dan akan dicoba kembali.`, error instanceof Error ? error.stack : String(error));
      }
      if ((error as { code?: string })?.code === "23503") {
        throw new ConflictException("Masih ada relasi data company yang belum dapat dihapus. Tidak ada data yang dihapus; periksa relasi foreign key pada database.");
      }
      throw error;
    } finally {
      if (ownsClient) client.release();
    }
  }

  private collectCompanyFileReferences(row: Record<string, unknown>, target: Set<string>) {
    const collectValue = (value: unknown) => {
      if (typeof value === "string") {
        if (value.trim()) target.add(value.trim());
      } else if (Array.isArray(value)) {
        value.forEach(collectValue);
      } else if (value && typeof value === "object") {
        Object.values(value as Record<string, unknown>).forEach(collectValue);
      }
    };

    for (const [key, value] of Object.entries(row ?? {})) {
      if (/(file|document|logo|banner|image|photo|foto|path|url|attachment)/i.test(key)) {
        collectValue(value);
      }
    }
  }

  private async removeCompanyFiles(references: Set<string>) {
    const workingDirectory = path.resolve(process.cwd());
    const allowedRoots = [
      path.resolve(workingDirectory, "uploads"),
      path.resolve(workingDirectory, "storage"),
    ];

    for (const reference of references) {
      try {
        let storedPath = reference.trim();
        if (/^https?:\/\//i.test(storedPath)) {
          const url = new URL(storedPath);
          storedPath = decodeURIComponent(url.pathname);
        }
        storedPath = decodeURIComponent(storedPath.split(/[?#]/, 1)[0]).replace(/\\/g, "/");

        const absolutePath = path.isAbsolute(storedPath)
          ? path.resolve(storedPath)
          : path.resolve(workingDirectory, storedPath.replace(/^\/+|^\.\//, ""));
        const isManagedFile = allowedRoots.some((root) => {
          const relative = path.relative(root, absolutePath);
          return relative !== "" && !relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative);
        });
        if (!isManagedFile) continue;
        await unlink(absolutePath).catch((error: NodeJS.ErrnoException) => {
          if (error.code !== "ENOENT") throw error;
        });
      } catch (error) {
        this.logger.warn(`File company tidak dapat dibersihkan (${reference}): ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  private async purgeExpiredTenantCompanies() {
    const lockClient = await this.db.connect();
    let locked = false;
    try {
      const lock = await lockClient.query(`SELECT pg_try_advisory_lock(718204, 12026) AS locked`);
      locked = Boolean(lock.rows[0]?.locked);
      if (!locked) return;

      const settingsResult = await lockClient.query(
        `SELECT company_payment_grace_days, unit_payment_grace_days,
                tenant_payment_grace_days, addon_payment_grace_days,
                inactive_company_retention_months,
                inactive_unit_retention_months,
                inactive_tenant_retention_months, inactive_addon_retention_months
         FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
      );
      const settings = settingsResult.rows[0] ?? {};
      await this.generateSubscriptionRenewalInvoices(lockClient);
      await this.deactivateOverdueSubscriptions(lockClient, settings);
      const companyRetentionMonths = Number(settings.inactive_company_retention_months);
      const unitRetentionMonths = Number(settings.inactive_unit_retention_months);
      const tenantRetentionMonths = Number(settings.inactive_tenant_retention_months);
      const addonRetentionMonths = Number(settings.inactive_addon_retention_months);

      await this.purgeExpiredCompanySetupDrafts(lockClient);
      await this.purgeExpiredTenantOnboardingPayments(lockClient);

      if (Number.isInteger(companyRetentionMonths) && companyRetentionMonths > 0) {
        const eligibleCompanies = await lockClient.query(`
          SELECT c.id::text AS id
          FROM companies.company c
          WHERE c.is_active = FALSE
            AND c.deactivated_at IS NOT NULL
            AND c.deactivated_at <= NOW() - ($1::integer * INTERVAL '1 month')
            AND NOT EXISTS (
              SELECT 1 FROM companies.company_units cu
              WHERE cu.company_id = c.id
                AND (
                  cu.is_active = TRUE
                  OR cu.deactivated_at IS NULL
                  OR $2::integer IS NULL
                  OR $2::integer < 1
                  OR cu.deactivated_at > NOW() - ($2::integer * INTERVAL '1 month')
                )
            )
          ORDER BY c.deactivated_at ASC
          LIMIT 50
        `, [companyRetentionMonths, Number.isInteger(unitRetentionMonths) && unitRetentionMonths > 0 ? unitRetentionMonths : null]);

        for (const row of eligibleCompanies.rows) {
          try {
            await this.deleteTenantCompany(row.id, true, lockClient);
            this.logger.log(`Company ${row.id} dan data turunannya dihapus setelah masa nonaktif ${companyRetentionMonths} bulan.`);
          } catch (error) {
            this.logger.error(`Company ${row.id} belum dapat dipurge; proses berikutnya akan mencoba lagi.`, error instanceof Error ? error.stack : String(error));
          }
        }
      }

      if (Number.isInteger(unitRetentionMonths) && unitRetentionMonths > 0) {
        const eligibleUnits = await lockClient.query(`
          SELECT cu.unit_uuid::text AS id
          FROM companies.company_units cu
          WHERE cu.is_active = FALSE
            AND cu.deactivated_at IS NOT NULL
            AND cu.deactivated_at <= NOW() - ($1::integer * INTERVAL '1 month')
          ORDER BY cu.deactivated_at ASC
          LIMIT 50
        `, [unitRetentionMonths]);

        for (const row of eligibleUnits.rows) {
          try {
            await this.deleteInactiveCompanyUnit(row.id, true, lockClient);
            this.logger.log(`Unit usaha ${row.id} dan data turunannya dihapus setelah masa nonaktif ${unitRetentionMonths} bulan.`);
          } catch (error) {
            this.logger.error(`Unit usaha ${row.id} belum dapat dipurge; proses berikutnya akan mencoba lagi.`, error instanceof Error ? error.stack : String(error));
          }
        }
      }

      if (Number.isInteger(tenantRetentionMonths) && tenantRetentionMonths > 0) {
        const eligibleTenants = await lockClient.query(`
          SELECT t.id::text AS id
          FROM core.tenants t
          WHERE t.is_active = FALSE
            AND t.deactivated_at IS NOT NULL
            AND t.deactivated_at <= NOW() - ($1::integer * INTERVAL '1 month')
          ORDER BY t.deactivated_at ASC
          LIMIT 25
        `, [tenantRetentionMonths]);

        for (const row of eligibleTenants.rows) {
          try {
            await this.deleteInactiveTenant(row.id, tenantRetentionMonths, lockClient);
            this.logger.log(`Tenant ${row.id} dan data turunannya dihapus setelah masa nonaktif ${tenantRetentionMonths} bulan.`);
          } catch (error) {
            this.logger.error(`Tenant ${row.id} belum dapat dipurge; proses berikutnya akan mencoba lagi.`, error instanceof Error ? error.stack : String(error));
          }
        }
      }

      if (Number.isInteger(addonRetentionMonths) && addonRetentionMonths > 0) {
        const eligibleAddons = await lockClient.query(`
          SELECT cam.id::text AS id, cam.company_id::text AS company_id,
                 cam.addon_module_id::text AS addon_module_id
          FROM companies.company_addon_modules cam
          WHERE cam.is_active = FALSE
            AND cam.deactivated_at IS NOT NULL
            AND cam.deactivated_at <= NOW() - ($1::integer * INTERVAL '1 month')
          ORDER BY cam.deactivated_at ASC
          LIMIT 50
        `, [addonRetentionMonths]);

        for (const row of eligibleAddons.rows) {
          try {
            await lockClient.query(
              `DELETE FROM companies.company_addon_modules WHERE id = $1::uuid AND is_active = FALSE`,
              [row.id],
            );
            this.logger.log(`Pemasangan Add-on ${row.addon_module_id} pada Company ${row.company_id} dihapus setelah masa retensi ${addonRetentionMonths} bulan.`);
          } catch (error) {
            this.logger.error(`Pemasangan Add-on ${row.id} belum dapat dihapus; proses berikutnya akan mencoba lagi.`, error instanceof Error ? error.stack : String(error));
          }
        }
      }
    } catch (error) {
      this.logger.error("Pemeriksaan retensi Company, unit usaha, tenant, dan Add-on otomatis gagal.", error instanceof Error ? error.stack : String(error));
    } finally {
      if (locked) await lockClient.query(`SELECT pg_advisory_unlock(718204, 12026)`).catch(() => undefined);
      lockClient.release();
    }
  }

  private async generateSubscriptionRenewalInvoices(client: PoolClient) {
    const result = await client.query(`
      WITH issuer AS (
        SELECT id FROM system.system_company
        WHERE is_active=TRUE ORDER BY created_at ASC LIMIT 1
      ), subscriptions AS (
        SELECT 'COMPANY'::text AS entity_type, c.id AS entity_id, c.user_id,
          c.company_name AS customer_name,
          COALESCE(NULLIF(ct.nama, ''), NULLIF(c.company_type, ''), 'Langganan Company') AS item_name,
          UPPER(COALESCE(c.subscription_billing_cycle, '')) AS billing_cycle,
          COALESCE(c.subscription_amount, price.final_price)::numeric AS amount,
          COALESCE(c.payment_due_at, CASE UPPER(c.subscription_billing_cycle)
            WHEN 'MONTHLY' THEN c.subscription_started_at + INTERVAL '1 month'
            WHEN 'YEARLY' THEN c.subscription_started_at + INTERVAL '1 year' END) AS due_at,
          c.provinsi_id::text AS provinsi_id, c.kabupaten_id::text AS kabupaten_id,
          NULL::text AS parent_name
        FROM companies.company c
        LEFT JOIN settings.company_types ct ON ct.kode=c.company_type_kode
        LEFT JOIN LATERAL (
          SELECT p.final_price FROM master.pricing_company_types p
          WHERE p.company_type_id=ct.id AND p.billing_cycle=UPPER(c.subscription_billing_cycle) AND p.is_active=TRUE
          ORDER BY p.updated_at DESC LIMIT 1
        ) price ON TRUE
        WHERE c.is_active=TRUE AND c.subscription_billing_cycle IS NOT NULL

        UNION ALL
        SELECT 'UNIT', cu.unit_uuid, COALESCE(c.owner_user_id,c.user_id), cu.unit_name,
          COALESCE(bu.nama,'Langganan Unit Usaha'), UPPER(COALESCE(cu.subscription_billing_cycle,'')),
          COALESCE(cu.subscription_amount,price.final_price)::numeric,
          COALESCE(cu.payment_due_at, CASE UPPER(cu.subscription_billing_cycle)
            WHEN 'MONTHLY' THEN cu.subscription_started_at + INTERVAL '1 month'
            WHEN 'YEARLY' THEN cu.subscription_started_at + INTERVAL '1 year' END),
          COALESCE(cu.provinsi_id,c.provinsi_id)::text, COALESCE(cu.kabupaten_id,c.kabupaten_id)::text,
          c.company_name
        FROM companies.company_units cu
        JOIN companies.company c ON c.id=cu.company_id AND c.is_active=TRUE
        LEFT JOIN master.bidang_usaha bu ON bu.id=cu.bidang_usaha_id
        LEFT JOIN LATERAL (
          SELECT p.final_price FROM master.pricing_bidang_usaha p
          WHERE p.bidang_usaha_id=cu.bidang_usaha_id AND p.billing_cycle=UPPER(cu.subscription_billing_cycle) AND p.is_active=TRUE
          ORDER BY p.updated_at DESC LIMIT 1
        ) price ON TRUE
        WHERE cu.is_active=TRUE AND cu.subscription_billing_cycle IS NOT NULL

        UNION ALL
        SELECT 'TENANT', t.id, COALESCE(application_owner.user_id, role_owner.user_id), t.nama,
          COALESCE(bu.nama,'Langganan Tenant'), UPPER(COALESCE(t.subscription_billing_cycle,'')),
          COALESCE(t.subscription_amount,price.final_price)::numeric,
          COALESCE(t.payment_due_at, CASE UPPER(t.subscription_billing_cycle)
            WHEN 'MONTHLY' THEN t.subscription_started_at + INTERVAL '1 month'
            WHEN 'YEARLY' THEN t.subscription_started_at + INTERVAL '1 year' END),
          t.provinsi_id::text, t.kabupaten_id::text, NULL::text
        FROM core.tenants t
        LEFT JOIN master.bidang_usaha bu ON bu.id=t.bidang_usaha_id
        LEFT JOIN LATERAL (
          SELECT p.final_price FROM master.pricing_bidang_usaha p
          WHERE p.bidang_usaha_id=t.bidang_usaha_id
            AND p.billing_cycle=UPPER(t.subscription_billing_cycle) AND p.is_active=TRUE
          ORDER BY p.updated_at DESC LIMIT 1
        ) price ON TRUE
        LEFT JOIN LATERAL (
          SELECT r.user_id FROM core.tenant_onboarding_requests r
          WHERE r.tenant_id=t.id
          ORDER BY r.reviewed_at DESC NULLS LAST, r.created_at DESC
          LIMIT 1
        ) application_owner ON TRUE
        LEFT JOIN LATERAL (
          SELECT ur.user_id FROM core.user_roles ur
          JOIN core.roles role ON role.id=ur.role_id AND LOWER(role.name)='seller'
          WHERE ur.tenant_id=t.id
          ORDER BY ur.user_id
          LIMIT 1
        ) role_owner ON TRUE
        WHERE t.is_active=TRUE AND t.subscription_billing_cycle IS NOT NULL

        UNION ALL
        SELECT 'ADDON', cam.id, COALESCE(c.owner_user_id,c.user_id), c.company_name,
          COALESCE(am.nama,am.kode,'Add-on Company'),
          UPPER(COALESCE(cam.subscription_billing_cycle,c.subscription_billing_cycle,'')),
          COALESCE(cam.subscription_amount,price.final_price)::numeric,
          COALESCE(cam.payment_due_at, CASE UPPER(COALESCE(cam.subscription_billing_cycle,c.subscription_billing_cycle,''))
            WHEN 'MONTHLY' THEN COALESCE(cam.subscription_started_at,cam.created_at) + INTERVAL '1 month'
            WHEN 'YEARLY' THEN COALESCE(cam.subscription_started_at,cam.created_at) + INTERVAL '1 year' END),
          c.provinsi_id::text,c.kabupaten_id::text,
          'Add-on · ' || c.company_name
        FROM companies.company_addon_modules cam
        JOIN companies.company c ON c.id=cam.company_id AND c.is_active=TRUE
        JOIN master.addon_modules am ON am.id=cam.addon_module_id
        LEFT JOIN LATERAL (
          SELECT p.final_price FROM master.pricing_addon_modules p
          WHERE p.addon_module_id=cam.addon_module_id
            AND p.billing_cycle=UPPER(COALESCE(cam.subscription_billing_cycle,c.subscription_billing_cycle))
            AND p.is_active=TRUE ORDER BY p.updated_at DESC LIMIT 1
        ) price ON TRUE
        WHERE cam.is_active=TRUE
          AND COALESCE(cam.subscription_billing_cycle,c.subscription_billing_cycle) IS NOT NULL
      ), due AS (
        SELECT s.*, CASE s.billing_cycle
          WHEN 'MONTHLY' THEN s.due_at + INTERVAL '1 month'
          WHEN 'YEARLY' THEN s.due_at + INTERVAL '1 year' END AS period_end,
          CASE s.entity_type WHEN 'COMPANY' THEN COALESCE(settings.company_payment_grace_days,0)
            WHEN 'UNIT' THEN COALESCE(settings.unit_payment_grace_days,0)
            WHEN 'TENANT' THEN COALESCE(settings.tenant_payment_grace_days,0)
            WHEN 'ADDON' THEN COALESCE(settings.addon_payment_grace_days,0) END AS grace_days
        FROM subscriptions s CROSS JOIN system.onboarding_settings settings
        WHERE settings.id=1 AND s.due_at <= NOW() AND s.amount > 0
          AND s.billing_cycle IN ('MONTHLY','YEARLY')
      ), inserted AS (
        INSERT INTO system.system_invoices (
          invoice_no,user_id,company_id,amount,status,created_at,source_type,
          subscription_entity_type,subscription_entity_id,subscription_period_start,
          subscription_period_end,payment_deadline_at
        )
        SELECT 'INV-RNW-' || to_char(d.due_at,'YYYYMMDD') || '-' || d.entity_type || '-' || upper(left(d.entity_id::text,8)),
          d.user_id,issuer.id,d.amount,'unpaid',NOW(),d.entity_type || '_RENEWAL',
          d.entity_type,d.entity_id,d.due_at,d.period_end,d.due_at + make_interval(days => d.grace_days)
        FROM due d CROSS JOIN issuer
        WHERE d.user_id IS NOT NULL AND d.period_end IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM system.system_invoices existing
            WHERE existing.subscription_entity_type=d.entity_type
              AND existing.subscription_entity_id=d.entity_id
              AND existing.subscription_period_end=d.period_end
          )
        ON CONFLICT DO NOTHING
        RETURNING id,invoice_no,user_id,amount,source_type,subscription_entity_type,
          subscription_entity_id,subscription_period_start,subscription_period_end,payment_deadline_at
      ), snapshots AS (
        INSERT INTO system.onboarding_invoice_snapshots (
          invoice_id,system_company_id,invoice_no,source_type,payer_name,payer_email,
          company_data,tenant_data,unit_usaha_data,pricing_data,issuer_data,subtotal,tax_amount,total
        )
        SELECT i.id,issuer.id,i.invoice_no,i.source_type,d.customer_name,u.email,
          CASE WHEN d.entity_type IN ('COMPANY','UNIT','ADDON') THEN jsonb_build_object(
            'company_name',COALESCE(d.parent_name,d.customer_name),'entity_name',d.customer_name,
            'company_type',CASE WHEN d.entity_type='COMPANY' THEN d.item_name ELSE NULL END,
            'provinsi_id',d.provinsi_id,'kabupaten_id',d.kabupaten_id,'parent_name',d.parent_name) ELSE '{}'::jsonb END,
          CASE WHEN d.entity_type='TENANT' THEN jsonb_build_object(
            'store_name',d.customer_name,'provinsi_id',d.provinsi_id,'kabupaten_id',d.kabupaten_id) ELSE '{}'::jsonb END,
          CASE WHEN d.entity_type='UNIT' THEN jsonb_build_object('items',jsonb_build_array(jsonb_build_object(
            'unit_name',d.customer_name,'business_field_name',d.item_name,'company_name',d.parent_name,
            'provinsi_id',d.provinsi_id,'kabupaten_id',d.kabupaten_id))) ELSE '{}'::jsonb END,
          jsonb_build_object('billing_cycle',d.billing_cycle,'period_start',d.due_at,'period_end',d.period_end,
            'subtotal',d.amount,'tax_amount',0,'total',d.amount,'items',jsonb_build_array(jsonb_build_object(
              'entity_type',d.entity_type,'name',d.item_name,'description',d.customer_name,
              'amount',d.amount,'period_start',d.due_at,'period_end',d.period_end))),
          jsonb_build_object('name',sc.name,'code',sc.code,'address',sc.alamat,'phone',sc.telepon,
            'email',sc.email,'website',sc.website),d.amount,0,d.amount
        FROM inserted i
        JOIN due d ON d.entity_type=i.subscription_entity_type AND d.entity_id=i.subscription_entity_id
          AND d.due_at=i.subscription_period_start
        JOIN core.users u ON u.id=i.user_id
        CROSS JOIN issuer
        JOIN system.system_company sc ON sc.id=issuer.id
        ON CONFLICT (invoice_id) DO NOTHING
        RETURNING invoice_id
      )
      SELECT COUNT(*)::int AS created_count FROM snapshots
    `);
    const count = Number(result.rows[0]?.created_count ?? 0);
    if (count) this.logger.log(`Membuat ${count} invoice perpanjangan langganan Company, unit, Tenant, dan Add-on.`);
  }

  private async deactivateOverdueSubscriptions(
    client: PoolClient,
    settings: Record<string, unknown>,
  ) {
    const companyGrace = settings.company_payment_grace_days;
    const unitGrace = settings.unit_payment_grace_days;
    const tenantGrace = settings.tenant_payment_grace_days;
    const addonGrace = settings.addon_payment_grace_days;

    if (companyGrace !== null && companyGrace !== undefined) {
      const result = await client.query(
        `UPDATE companies.company
         SET is_active = FALSE,
             deactivated_at = COALESCE(deactivated_at, NOW()),
             updated_at = NOW()
         WHERE is_active = TRUE
           AND payment_due_at IS NOT NULL
           AND payment_due_at + make_interval(days => $1::integer) <= NOW()
         RETURNING id`,
        [Number(companyGrace)],
      );
      for (const row of result.rows) {
        this.logger.warn(`Company ${row.id} dinonaktifkan otomatis karena tagihan melewati masa toleransi ${companyGrace} hari.`);
      }
    }

    if (unitGrace !== null && unitGrace !== undefined) {
      const result = await client.query(
        `UPDATE companies.company_units cu
         SET is_active = FALSE,
             deactivated_at = COALESCE(cu.deactivated_at, NOW()),
             company_deactivated_at = NULL,
             updated_at = NOW()
         FROM companies.company c
         WHERE c.id = cu.company_id
           AND c.is_active = TRUE
           AND cu.is_active = TRUE
           AND cu.payment_due_at IS NOT NULL
           AND cu.payment_due_at + make_interval(days => $1::integer) <= NOW()
         RETURNING cu.unit_uuid, cu.unit_name`,
        [Number(unitGrace)],
      );
      for (const row of result.rows) {
        this.logger.warn(`Unit usaha ${row.unit_uuid} (${row.unit_name}) dinonaktifkan otomatis karena tagihan melewati masa toleransi ${unitGrace} hari.`);
      }
    }

    if (tenantGrace !== null && tenantGrace !== undefined) {
      const result = await client.query(
        `UPDATE core.tenants
         SET is_active = FALSE,
             deactivated_at = COALESCE(deactivated_at, NOW()),
             updated_at = NOW()
         WHERE is_active = TRUE
           AND payment_due_at IS NOT NULL
           AND payment_due_at + make_interval(days => $1::integer) <= NOW()
         RETURNING id, nama`,
        [Number(tenantGrace)],
      );
      for (const row of result.rows) {
        this.logger.warn(`Tenant ${row.id} (${row.nama}) dinonaktifkan otomatis karena tagihan melewati masa toleransi ${tenantGrace} hari.`);
      }
    }

    if (addonGrace !== null && addonGrace !== undefined) {
      const result = await client.query(
        `UPDATE companies.company_addon_modules cam
         SET is_active = FALSE,
             deactivated_at = COALESCE(cam.deactivated_at, NOW()),
             updated_at = NOW()
         FROM companies.company c
         WHERE c.id = cam.company_id
           AND c.is_active = TRUE
           AND cam.is_active = TRUE
           AND cam.payment_due_at IS NOT NULL
           AND cam.payment_due_at + make_interval(days => $1::integer) <= NOW()
         RETURNING cam.id, cam.company_id, cam.addon_module_id`,
        [Number(addonGrace)],
      );
      for (const row of result.rows) {
        this.logger.warn(`Add-on ${row.addon_module_id} pada Company ${row.company_id} dinonaktifkan otomatis setelah toleransi pembayaran ${addonGrace} hari.`);
      }
    }
  }

  async deleteInactiveCompanyUnit(unitUuid: string, automatic = false, transactionClient?: PoolClient) {
    const ownsClient = !transactionClient;
    const client = transactionClient ?? await this.db.connect();
    try {
      await client.query("BEGIN");
      const unitResult = await client.query(
        `SELECT cu.unit_uuid, cu.company_id, cu.unit_name, cu.unit_logo,
                cu.is_active, cu.deactivated_at, cu.company_deactivated_at
         FROM companies.company_units cu
         WHERE cu.unit_uuid = $1::uuid
         FOR UPDATE`,
        [unitUuid],
      );
      const unit = unitResult.rows[0];
      if (!unit) throw new BadRequestException("Unit usaha tidak ditemukan.");
      if (unit.is_active || !unit.deactivated_at) {
        throw new ConflictException("Unit usaha harus nonaktif dan memiliki tanggal nonaktif sebelum dihapus permanen.");
      }

      const settings = await client.query(
        `SELECT inactive_unit_retention_months FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
      );
      const retentionMonths = Number(settings.rows[0]?.inactive_unit_retention_months);
      if (!Number.isInteger(retentionMonths) || retentionMonths < 1) {
        throw new ConflictException("Atur masa retensi unit usaha tidak aktif di Konfigurasi Sistem sebelum menghapus unit.");
      }
      const eligible = await client.query(
        `SELECT $1::timestamp <= NOW() - ($2::integer * INTERVAL '1 month') AS eligible`,
        [unit.deactivated_at, retentionMonths],
      );
      if (!eligible.rows[0]?.eligible) {
        throw new ConflictException(`Unit usaha baru dapat dihapus setelah tidak aktif selama ${retentionMonths} bulan.`);
      }

      const filesToRemove = new Set<string>();
      this.collectCompanyFileReferences(unit, filesToRemove);
      const scopedTables = await client.query(`
        SELECT table_schema, table_name
        FROM information_schema.columns
        JOIN information_schema.tables USING (table_schema, table_name)
        WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
          AND table_schema NOT LIKE 'pg_%'
          AND table_type = 'BASE TABLE'
          AND column_name = 'unit_uuid'
          AND data_type IN ('uuid', 'character varying', 'text', 'character')
          AND NOT (table_schema = 'core' AND table_name = 'users')
          AND NOT (table_schema = 'companies' AND table_name = 'company_units')
        GROUP BY table_schema, table_name
        ORDER BY table_schema, table_name
      `);
      const quote = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
      for (const table of scopedTables.rows) {
        const qualifiedName = `${quote(table.table_schema)}.${quote(table.table_name)}`;
        const scopedRows = await client.query(
          `SELECT * FROM ${qualifiedName} WHERE unit_uuid::text = $1::text`,
          [unitUuid],
        );
        for (const row of scopedRows.rows) this.collectCompanyFileReferences(row, filesToRemove);
      }

      // Users remain global buyer accounts. Remove only the selected-unit
      // context before deleting the unit root; configured FK cascades clean
      // unit-owned records while the transaction protects against partial purge.
      const userUnitColumn = await client.query(`
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'core' AND table_name = 'users' AND column_name = 'unit_uuid'
        LIMIT 1
      `);
      if (userUnitColumn.rowCount) {
        await client.query(
          `UPDATE core.users SET unit_uuid = NULL, status_aktif = 1, updated_at = NOW()
           WHERE unit_uuid = $1::uuid`,
          [unitUuid],
        );
      }

      await client.query(`DELETE FROM companies.company_units WHERE unit_uuid = $1::uuid`, [unitUuid]);
      await client.query("COMMIT");
      await this.removeCompanyFiles(filesToRemove);
      return { id: unitUuid, deleted: true, automatic };
    } catch (error) {
      await client.query("ROLLBACK");
      if (automatic) {
        this.logger.error(`Purge unit usaha ${unitUuid} gagal; data dipertahankan dan akan dicoba kembali.`, error instanceof Error ? error.stack : String(error));
      }
      if ((error as { code?: string })?.code === "23503") {
        throw new ConflictException("Masih ada relasi data unit usaha yang belum dapat dihapus. Tidak ada data yang dihapus; periksa relasi foreign key pada database.");
      }
      throw error;
    } finally {
      if (ownsClient) client.release();
    }
  }

  private async purgeExpiredCompanySetupDrafts(client: PoolClient) {
    const filesToRemove = new Set<string>();
    let expiredCount = 0;
    try {
      await client.query("BEGIN");
      const expiredDrafts = await client.query(`
        SELECT d.id, d.user_id, d.company_logo
        FROM companies.setup_drafts d
        JOIN core.users u ON u.id = d.user_id
        WHERE d.status = 'pending'
          AND d.payment_deadline_at IS NOT NULL
          AND d.payment_deadline_at <= NOW()
          AND u.status_setup IN ('ready_for_payment', 'waiting_payment')
          AND NOT EXISTS (
            SELECT 1 FROM system.system_invoices i
            WHERE i.user_id = d.user_id AND i.status = 'paid'
          )
          AND NOT EXISTS (
            SELECT 1 FROM core.tenant_onboarding_requests tr
            WHERE tr.user_id = d.user_id AND tr.status = 'WAITING_PAYMENT'
          )
        ORDER BY d.payment_deadline_at ASC
        LIMIT 50
        FOR UPDATE OF d, u SKIP LOCKED
      `);

      for (const draft of expiredDrafts.rows) {
        if (draft.company_logo) filesToRemove.add(String(draft.company_logo));
        const invoices = await client.query(
          `SELECT id FROM system.system_invoices WHERE user_id = $1::uuid AND status = 'unpaid' FOR UPDATE`,
          [draft.user_id],
        );
        const invoiceIds = invoices.rows.map((invoice: { id: string }) => invoice.id);
        if (invoiceIds.length) {
          await client.query(
            `UPDATE system.system_transactions SET status = 'failed'
             WHERE invoice_id = ANY($1::uuid[]) AND status = 'unpaid'`,
            [invoiceIds],
          );
          await client.query(
            `UPDATE system.system_invoices SET status = 'failed'
             WHERE id = ANY($1::uuid[]) AND status = 'unpaid'`,
            [invoiceIds],
          );
        }
        await client.query(
          `UPDATE core.users
           SET status_setup = 'draft', has_paid = FALSE, is_approved = FALSE,
               deposit_amount = 0, updated_at = NOW()
           WHERE id = $1::uuid`,
          [draft.user_id],
        );
        await client.query(`DELETE FROM companies.setup_drafts WHERE id = $1::uuid`, [draft.id]);
        expiredCount += 1;
      }

      await client.query("COMMIT");
      await this.removeCompanyFiles(filesToRemove);
      if (expiredCount) {
        this.logger.log(`Menghapus ${expiredCount} draft onboarding company yang melewati tenggat pembayaran.`);
      }
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      this.logger.error("Pembersihan draft onboarding yang kedaluwarsa gagal; datanya dipertahankan.", error instanceof Error ? error.stack : String(error));
    }
  }

  private async purgeExpiredTenantOnboardingPayments(client: PoolClient) {
    let expiredCount = 0;
    try {
      await client.query("BEGIN");
      const expiredRequests = await client.query(`
        SELECT r.id, r.user_id
        FROM core.tenant_onboarding_requests r
        JOIN core.users u ON u.id = r.user_id
        WHERE r.status = 'WAITING_PAYMENT'
          AND r.payment_deadline_at IS NOT NULL
          AND r.payment_deadline_at <= NOW()
        ORDER BY r.payment_deadline_at ASC
        LIMIT 50
        FOR UPDATE OF r, u SKIP LOCKED
      `);

      for (const request of expiredRequests.rows) {
        const invoices = await client.query(
          `SELECT id FROM system.system_invoices
           WHERE user_id = $1::uuid AND status = 'unpaid'
           ORDER BY created_at DESC FOR UPDATE`,
          [request.user_id],
        );
        const invoiceIds = invoices.rows.map((invoice: { id: string }) => invoice.id);
        if (invoiceIds.length) {
          await client.query(
            `UPDATE system.system_transactions SET status = 'failed'
             WHERE invoice_id = ANY($1::uuid[]) AND status = 'unpaid'`,
            [invoiceIds],
          );
          await client.query(
            `UPDATE system.system_invoices SET status = 'failed'
             WHERE id = ANY($1::uuid[]) AND status = 'unpaid'`,
            [invoiceIds],
          );
        }
        await client.query(
          `UPDATE core.users
           SET status_setup = 'draft', has_paid = FALSE, is_approved = FALSE,
               deposit_amount = 0, updated_at = NOW()
           WHERE id = $1::uuid`,
          [request.user_id],
        );
        await client.query(
          `DELETE FROM core.tenant_onboarding_requests WHERE id = $1::uuid`,
          [request.id],
        );
        expiredCount += 1;
      }

      await client.query("COMMIT");
      if (expiredCount) {
        this.logger.log(`Menutup ${expiredCount} pengajuan onboarding Tenant yang melewati tenggat pembayaran.`);
      }
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      this.logger.error("Pembersihan pengajuan onboarding Tenant yang kedaluwarsa gagal; data dipertahankan.", error instanceof Error ? error.stack : String(error));
    }
  }

  async deleteTenantSellerManually(id: string) {
    const setting = await this.db.query(
      `SELECT inactive_tenant_retention_months
       FROM system.onboarding_settings
       WHERE id = 1
       LIMIT 1`,
    );
    const retentionMonths = Number(setting.rows[0]?.inactive_tenant_retention_months);
    if (!Number.isInteger(retentionMonths) || retentionMonths < 1) {
      throw new BadRequestException("Masa retensi tenant belum dikonfigurasi.");
    }

    const client = await this.db.connect();
    try {
      await this.deleteInactiveTenant(
        id,
        retentionMonths,
        client,
        process.env.NODE_ENV === "development",
      );
      return { id, deleted: true };
    } finally {
      client.release();
    }
  }

  private async deleteInactiveTenant(
    id: string,
    retentionMonths: number,
    client: PoolClient,
    allowBeforeRetention = false,
  ) {
    const filesToRemove = new Set<string>();
    try {
      await client.query("BEGIN");
      const tenantResult = await client.query(
        `SELECT id, is_active, deactivated_at, logo_url, banner
         FROM core.tenants WHERE id = $1::uuid FOR UPDATE`,
        [id],
      );
      const tenant = tenantResult.rows[0];
      if (!tenant) throw new BadRequestException("Tenant tidak ditemukan.");
      if (tenant.is_active || !tenant.deactivated_at) {
        throw new ConflictException("Tenant aktif atau tanggal nonaktif belum tercatat.");
      }
      const eligible = await client.query(
        `SELECT $1::timestamp <= NOW() - ($2::integer * INTERVAL '1 month') AS eligible`,
        [tenant.deactivated_at, retentionMonths],
      );
      if (!eligible.rows[0]?.eligible && !allowBeforeRetention) {
        throw new ConflictException(`Tenant baru dapat dihapus setelah tidak aktif selama ${retentionMonths} bulan.`);
      }
      this.collectCompanyFileReferences(tenant, filesToRemove);

      const scopedTables = await client.query(`
        WITH RECURSIVE scoped AS (
          SELECT cls.oid AS relation_oid, ns.nspname AS table_schema, cls.relname AS table_name
          FROM pg_class cls
          JOIN pg_namespace ns ON ns.oid = cls.relnamespace
          WHERE cls.relkind IN ('r', 'p')
            AND ns.nspname NOT IN ('information_schema', 'pg_catalog')
            AND ns.nspname NOT LIKE 'pg_%'
            AND cls.oid NOT IN ('core.users'::regclass::oid, 'core.tenants'::regclass::oid)
            AND EXISTS (
              SELECT 1 FROM information_schema.columns col
              WHERE col.table_schema = ns.nspname
                AND col.table_name = cls.relname
                AND col.column_name = 'tenant_id'
                AND col.data_type IN ('uuid', 'character varying', 'text', 'character')
            )
        ),
        dependencies AS (
          SELECT fk.conrelid AS child_oid, fk.confrelid AS parent_oid
          FROM pg_constraint fk
          JOIN scoped child ON child.relation_oid = fk.conrelid
          JOIN scoped parent ON parent.relation_oid = fk.confrelid
          WHERE fk.contype = 'f'
        ),
        walk(relation_oid, depth, visited) AS (
          SELECT relation_oid, 0, ARRAY[relation_oid]::oid[] FROM scoped
          UNION ALL
          SELECT dep.child_oid, walk.depth + 1, walk.visited || dep.child_oid
          FROM walk
          JOIN dependencies dep ON dep.parent_oid = walk.relation_oid
          WHERE NOT dep.child_oid = ANY(walk.visited)
        ),
        ranked AS (
          SELECT relation_oid, MAX(depth) AS dependency_depth
          FROM walk GROUP BY relation_oid
        )
        SELECT scoped.table_schema, scoped.table_name
        FROM scoped JOIN ranked USING (relation_oid)
        ORDER BY ranked.dependency_depth DESC, scoped.table_schema, scoped.table_name
      `);

      for (const table of scopedTables.rows) {
        const qualifiedName = `"${String(table.table_schema).replace(/"/g, '""')}"."${String(table.table_name).replace(/"/g, '""')}"`;
        const rows = await client.query(
          `SELECT * FROM ${qualifiedName} WHERE tenant_id::text = $1::text`,
          [id],
        );
        for (const row of rows.rows) this.collectCompanyFileReferences(row, filesToRemove);
        await client.query(
          `DELETE FROM ${qualifiedName} WHERE tenant_id::text = $1::text`,
          [id],
        );
      }

      // Keep global user accounts and buyer access. Remove only their tenant context.
      await client.query(
        `UPDATE core.users SET tenant_id = NULL, status_aktif = 1, updated_at = NOW()
         WHERE tenant_id = $1::uuid`,
        [id],
      );
      await client.query(`DELETE FROM core.tenants WHERE id = $1::uuid`, [id]);
      await client.query("COMMIT");
      await this.removeCompanyFiles(filesToRemove);
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    }
  }

  // =====================================================================
  // 10. DETAIL UNIT USAHA
  // =====================================================================
  async getUnitDetail(unitUuid: string, admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const hasGlobalScope = admin?.isSuperAdmin === true || scopeLevel === "GLOBAL";
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    const q = await this.db.query(
      `
      SELECT
        cu.*,
        c.is_active AS company_is_active,
        c.company_name,
        c.company_type_kode,
        c.company_email,
        c.no_telp AS company_phone,
        company_owner.nama AS company_owner_name,
        company_owner.email AS company_owner_email,
        company_owner.no_hp AS company_owner_phone,
        unit_user.nama AS unit_user_name,
        unit_user.email AS unit_user_email,
        unit_user.no_hp AS unit_user_phone,
        business.nama AS bidang_usaha_name,
        province.name AS provinsi,
        regency.name AS kabupaten,
        district.name AS kecamatan,
        village.name AS desa,
        COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle) AS resolved_subscription_billing_cycle,
        COALESCE(cu.subscription_started_at, cu.created_at) AS resolved_subscription_started_at,
        COALESCE(cu.subscription_amount, unit_pricing.final_price) AS resolved_subscription_amount,
        (cu.subscription_amount IS NULL AND unit_pricing.final_price IS NOT NULL) AS amount_from_current_price,
        COALESCE(
          cu.payment_due_at,
          CASE UPPER(COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle))
            WHEN 'YEARLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 year'
            WHEN 'MONTHLY' THEN COALESCE(cu.subscription_started_at, cu.created_at) + INTERVAL '1 month'
            ELSE NULL
          END
        ) AS resolved_payment_due_at,
        (cu.is_active = FALSE AND cu.deactivated_at IS NOT NULL AND cu.deactivated_at <= NOW() - (
          SELECT inactive_unit_retention_months * INTERVAL '1 month'
          FROM system.onboarding_settings WHERE id = 1
        )) AS deletion_eligible,

        COALESCE(
          ARRAY(
            SELECT DISTINCT COALESCE(sector.nama, cs.sector_name)
            FROM companies.company_sectors cs
            LEFT JOIN master.bidang_usaha sector ON sector.id = cs.bidang_usaha_id
            WHERE cs.unit_uuid = cu.unit_uuid
              AND COALESCE(sector.nama, cs.sector_name) IS NOT NULL
          ),
          '{}'
        ) AS bidang_usaha

      FROM companies.company_units cu
      JOIN companies.company c ON c.id = cu.company_id
      LEFT JOIN core.users company_owner ON company_owner.id = c.user_id
      LEFT JOIN core.users unit_user ON unit_user.id = cu.user_id
      LEFT JOIN master.bidang_usaha business ON business.id = cu.bidang_usaha_id
      LEFT JOIN wilayah.provinsi province ON province.id = cu.provinsi_id
      LEFT JOIN wilayah.kabupaten regency ON regency.id = cu.kabupaten_id
      LEFT JOIN wilayah.kecamatan district ON district.id = cu.kecamatan_id
      LEFT JOIN wilayah.desa village ON village.id = cu.desa_id
      LEFT JOIN LATERAL (
        SELECT pricing.final_price
        FROM master.pricing_bidang_usaha pricing
        WHERE pricing.bidang_usaha_id = cu.bidang_usaha_id
          AND pricing.billing_cycle = COALESCE(cu.subscription_billing_cycle, c.subscription_billing_cycle)
          AND pricing.is_active = TRUE
        ORDER BY pricing.updated_at DESC
        LIMIT 1
      ) unit_pricing ON TRUE

      WHERE cu.unit_uuid = $1::uuid
        AND (
          $2::boolean
          OR ($3::text = 'PROVINCE' AND COALESCE(cu.provinsi_id, c.provinsi_id) = $4::text)
          OR ($3::text = 'KABUPATEN'
            AND COALESCE(cu.provinsi_id, c.provinsi_id) = $4::text
            AND COALESCE(cu.kabupaten_id, c.kabupaten_id) = $5::text)
        )
      `,
      [unitUuid, hasGlobalScope, scopeLevel, provinceId, kabupatenId],
    );

    const unit = q.rows[0];
    if (!unit) return null;

    const [bankAccounts, paymentMethods] = await Promise.all([
      this.db.query(
        `SELECT account.id, account.account_type, account.bank_name, account.account_number,
                account.account_name, account.account_code, account.account_holder_name,
                account.is_active
         FROM companies.company_unit_bank_accounts link
         JOIN finance.cash_accounts account ON account.id = link.account_id
         WHERE link.unit_uuid = $1::uuid
         ORDER BY account.account_name`,
        [unitUuid],
      ),
      this.db.query(
        `SELECT method.id, method.code, method.name, method.type, method.description,
                method.is_active, method.is_public
         FROM companies.company_unit_payment_methods link
         JOIN finance.payment_methods method ON method.id = link.payment_method_id
         WHERE link.unit_uuid = $1::uuid
         ORDER BY method.name`,
        [unitUuid],
      ),
    ]);

    return {
      ...unit,
      bank_accounts: bankAccounts.rows,
      payment_methods: paymentMethods.rows,
    };
  }

  // =====================================================================
  // 11. LIST ADMIN
  // =====================================================================
  async getAdmins() {
    const q = await this.db.query(`
      SELECT DISTINCT
        u.id,
        u.nama,
        u.email,
        role_data.role,
        u.province_id,
        p.name AS province_name,
        assignment.scope_level AS admin_scope_level,
        assignment.kabupaten_id,
        k.name AS kabupaten_name,
        creator.nama AS created_by_name,
        assignment.created_by_admin_id,
        assignment.created_at AS assigned_at,
        u.status_aktif,
        u.created_at
      FROM core.users u
      LEFT JOIN wilayah.provinsi p
        ON p.id = u.province_id
      LEFT JOIN admin.admin_scope_assignments assignment
        ON assignment.admin_id = u.id
      LEFT JOIN wilayah.kabupaten k
        ON k.id = assignment.kabupaten_id
      LEFT JOIN core.users creator
        ON creator.id = assignment.created_by_admin_id
      INNER JOIN LATERAL (
        SELECT STRING_AGG(DISTINCT r.name, ', ' ORDER BY r.name) AS role
        FROM core.user_roles ur
        INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
        INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
        WHERE ur.user_id = u.id AND rs.code = 'SYSTEM'
      ) role_data ON role_data.role IS NOT NULL
      ORDER BY u.created_at DESC
    `);

    return q.rows;
  }

  // =====================================================================
  // 12. ADD SYSTEM ADMIN
  // =====================================================================
  async addAdmin(data: any, createdByAdminId?: string) {
    const nama = String(data?.nama ?? "").trim();
    const email = String(data?.email ?? "").trim().toLowerCase();
    const provinceId = String(data?.province_id ?? "").trim();
    const kabupatenId = String(data?.kabupaten_id ?? "").trim();
    const scopeLevel = String(data?.scope_level ?? "").trim().toUpperCase();
    const roleId = String(data?.role_id ?? "").trim();

    if (!nama) {
      throw new BadRequestException("Nama admin wajib diisi");
    }

    if (!email) {
      throw new BadRequestException("Email admin wajib diisi");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException("Format email tidak valid");
    }

    if (!createdByAdminId) {
      throw new BadRequestException("Identitas admin pembuat tidak ditemukan");
    }

    if (!new Set(["GLOBAL", "PROVINCE", "KABUPATEN"]).has(scopeLevel)) {
      throw new BadRequestException("Pilih cakupan admin Pusat, Provinsi, atau Kabupaten/Kota");
    }

    if (scopeLevel !== "GLOBAL" && !provinceId) {
      throw new BadRequestException(
        "Provinsi penugasan admin wajib dipilih",
      );
    }

    if (scopeLevel === "KABUPATEN" && !kabupatenId) {
      throw new BadRequestException("Kabupaten/Kota penugasan admin wajib dipilih");
    }
    if (scopeLevel !== "KABUPATEN" && kabupatenId) {
      throw new BadRequestException("Cakupan Pusat atau Provinsi tidak boleh memiliki penugasan Kabupaten/Kota");
    }

    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

      const provinceQ = scopeLevel === "GLOBAL"
        ? { rows: [] as Array<{ id: string; name: string }> }
        : await client.query(
            `
            SELECT id, name
            FROM wilayah.provinsi
            WHERE id = $1
            LIMIT 1
            `,
            [provinceId],
          );

      if (scopeLevel !== "GLOBAL" && !provinceQ.rows[0]) {
        throw new BadRequestException(
          "Provinsi yang dipilih tidak ditemukan",
        );
      }

      let kabupaten: { id: string; name: string } | null = null;
      if (scopeLevel === "KABUPATEN") {
        const kabupatenQ = await client.query(
          `SELECT id, name, provinsi_id FROM wilayah.kabupaten WHERE id = $1 AND provinsi_id = $2 LIMIT 1`,
          [kabupatenId, provinceId],
        );
        kabupaten = kabupatenQ.rows[0] ?? null;
        if (!kabupaten) {
          throw new BadRequestException("Kabupaten/Kota tidak ditemukan pada provinsi yang dipilih");
        }
      }

      const existing = await client.query(
        `
        SELECT id
        FROM core.users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1
        `,
        [email],
      );

      if (existing.rows.length > 0) {
        throw new BadRequestException("Email sudah digunakan");
      }

      if (!roleId) {
        throw new BadRequestException(
          "Role admin sistem wajib dipilih",
        );
      }

      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(roleId)) {
        throw new BadRequestException(
          "Role admin sistem tidak valid",
        );
      }

      const roleQ = await client.query(
        `
        SELECT
          r.id,
          r.name
        FROM core.roles r
        INNER JOIN core.role_scopes rs
          ON rs.id = r.scope_id
        WHERE r.id = $1::uuid
          AND r.is_active = true
          AND rs.code = 'SYSTEM'
          AND rs.is_active = true
        LIMIT 1
        `,
        [roleId],
      );

      const selectedRole = roleQ.rows[0];

      if (!selectedRole) {
        throw new BadRequestException(
          "Role tidak valid, tidak aktif, atau bukan bagian dari scope SYSTEM",
        );
      }

      // SUPER_ADMIN tidak dapat diberikan melalui form tambah admin biasa.
      if (String(selectedRole.name).trim().toUpperCase() === "SUPER_ADMIN") {
        throw new BadRequestException(
          "Role SUPER_ADMIN tidak dapat diberikan melalui form ini",
        );
      }

      // Password awal tidak diketahui admin pembuat. Admin baru membuatnya
      // sendiri melalui tautan first-login yang hanya berlaku satu kali.
      const passwordHash = await argon2.hash(randomBytes(48).toString("hex"));

      const userQ = await client.query(
        `
        INSERT INTO core.users (
          nama,
          email,
          password_hash,
          role,
          province_id,
          status_setup,
          status_aktif,
          is_admin,
          is_approved,
          first_login
        )
        VALUES (
          $1,
          $2,
          $3,
          'SYSTEM_ADMIN',
          $4,
          'approved',
          1,
          true,
          true,
          true
        )
        RETURNING
          id,
          nama,
          email,
          role,
          province_id,
          status_aktif,
          is_admin,
          is_approved
        `,
        // core.users.role dipertahankan sebagai penanda legacy agar
        // mekanisme login lama yang mengandalkan SYSTEM_ADMIN tidak rusak.
        // Role yang benar-benar dipilih disimpan di core.user_roles.
        [nama, email, passwordHash, scopeLevel === "GLOBAL" ? null : provinceId],
      );

      const admin = userQ.rows[0];

      await client.query(
        `
        INSERT INTO core.user_roles (
          user_id,
          role_id
        )
        VALUES ($1, $2)
        `,
        [admin.id, selectedRole.id],
      );

      await client.query(
        `
        INSERT INTO admin.admin_scope_assignments (
          admin_id, scope_level, province_id, kabupaten_id,
          created_by_admin_id, updated_by_admin_id
        )
        VALUES ($1::uuid, $2, $3, $4, $5::uuid, $5::uuid)
        `,
        [admin.id, scopeLevel, scopeLevel === "GLOBAL" ? null : provinceId, scopeLevel === "KABUPATEN" ? kabupatenId : null, createdByAdminId],
      );

      await client.query("COMMIT");

      const passwordSetupNotification = await this.sendAdminPasswordSetupLink(
        String(admin.id),
        String(admin.email),
        String(admin.nama ?? nama),
        "first_login",
      );

      return {
        ...admin,
        province_name: provinceQ.rows[0]?.name ?? null,
        admin_scope_level: scopeLevel,
        kabupaten_id: kabupaten?.id ?? null,
        kabupaten_name: kabupaten?.name ?? null,
        created_by_admin_id: createdByAdminId,
        password_setup_notification: passwordSetupNotification,
      };
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Koneksi/transaksi mungkin sudah tidak tersedia.
      }
      throw error;
    } finally {
      client.release();
    }
  }

  // =====================================================================
  // 13. DELETE SYSTEM ADMIN
  // =====================================================================
  async deleteAdmin(id: string) {
    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

      const adminQ = await client.query(
        `
        SELECT
          u.id,
          BOOL_OR(UPPER(r.name) = 'SUPER_ADMIN') AS is_super_admin
        FROM core.users u
        INNER JOIN core.user_roles ur
          ON ur.user_id = u.id
        INNER JOIN core.roles r
          ON r.id = ur.role_id
        INNER JOIN core.role_scopes rs
          ON rs.id = r.scope_id
        WHERE u.id = $1::uuid
          AND rs.code = 'SYSTEM'
        GROUP BY u.id
        LIMIT 1
        `,
        [id],
      );

      if (!adminQ.rows[0]) {
        throw new BadRequestException(
          "Admin dengan scope SYSTEM tidak ditemukan",
        );
      }

      if (adminQ.rows[0].is_super_admin) {
        throw new BadRequestException(
          "SUPER_ADMIN tidak dapat dihapus melalui menu ini",
        );
      }

      // Hapus seluruh assignment role SYSTEM milik admin tersebut.
      // Role dari scope lain, jika ada, tidak ikut dihapus.
      await client.query(
        `
        DELETE FROM core.user_roles ur
        USING core.roles r, core.role_scopes rs
        WHERE ur.role_id = r.id
          AND r.scope_id = rs.id
          AND rs.code = 'SYSTEM'
          AND ur.user_id = $1::uuid
        `,
        [id],
      );

      // Nonaktifkan user agar data historis tetap aman
      await client.query(
        `
        UPDATE core.users
        SET
          is_admin = false,
          status_aktif = 0,
          updated_at = NOW()
        WHERE id = $1::uuid
        `,
        [id],
      );

      await client.query("COMMIT");

      return {
        message: "Admin sistem berhasil dihapus",
      };
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Koneksi/transaksi mungkin sudah tidak tersedia.
      }
      throw error;
    } finally {
      client.release();
    }
  }

  // =====================================================================
  // 14. RESET PASSWORD SYSTEM ADMIN
  // =====================================================================
  async resetAdminPassword(id: string) {
    const result = await this.db.query(
      `
      SELECT u.id, u.email, u.nama, u.first_login
      FROM core.users u
      WHERE u.id = $1::uuid
        AND EXISTS (
          SELECT 1
          FROM core.user_roles ur
          INNER JOIN core.roles r
            ON r.id = ur.role_id
          INNER JOIN core.role_scopes rs
            ON rs.id = r.scope_id
          WHERE ur.user_id = u.id
            AND rs.code = 'SYSTEM'
            AND UPPER(r.name) <> 'SUPER_ADMIN'
        )
        AND NOT EXISTS (
          SELECT 1
          FROM core.user_roles ur2
          INNER JOIN core.roles r2
            ON r2.id = ur2.role_id
          WHERE ur2.user_id = u.id
            AND UPPER(r2.name) = 'SUPER_ADMIN'
        )
      `,
      [id],
    );

    const admin = result.rows[0];
    if (!admin) {
      throw new BadRequestException(
        "Admin sistem tidak ditemukan atau tidak dapat di-reset melalui menu ini",
      );
    }

    const notification = await this.sendAdminPasswordSetupLink(
      String(admin.id),
      String(admin.email),
      String(admin.nama ?? "Administrator"),
      admin.first_login ? "first_login" : "forgot_password",
    );

    return {
      message: notification.sent
        ? `Tautan pengaturan password telah dikirim ke ${admin.email}.`
        : notification.developmentLink
          ? "Email belum dikonfigurasi. Tautan pengaturan password tersedia untuk pengembangan lokal."
          : notification.error ?? "Tautan pengaturan password gagal dikirim.",
      emailSent: notification.sent,
      ...(notification.developmentLink ? { developmentLink: notification.developmentLink } : {}),
      ...(notification.error ? { deliveryError: notification.error } : {}),
    };
  }

  // =====================================================================
  // 15. UNIT USAHA TABLE
  // =====================================================================
  async getUnitUsahaTable(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    return this.getUnits(admin);
  }
}
