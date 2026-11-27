import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";

type AddonFilter = { search?: string; status?: string };
export type AddonAdminScope = {
  isSuperAdmin?: boolean;
  admin_scope_level?: string | null;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
};

function appendScope(clauses: string[], params: unknown[], admin?: AddonAdminScope) {
  const level = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
  if (admin?.isSuperAdmin === true || level === "GLOBAL") return;
  const provinceId = String(admin?.admin_province_id ?? "").trim();
  const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
  if (level === "PROVINCE" && provinceId) {
    params.push(provinceId);
    clauses.push(`c.provinsi_id::text = $${params.length}::text`);
    return;
  }
  if (level === "KABUPATEN" && provinceId && kabupatenId) {
    params.push(provinceId, kabupatenId);
    clauses.push(`c.provinsi_id::text = $${params.length - 1}::text AND c.kabupaten_id::text = $${params.length}::text`);
    return;
  }
  clauses.push("FALSE");
}

@Injectable()
export class CompanyAddonsAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private async queryRows(where = "", params: unknown[] = []) {
    const result = await this.db.query(
      `SELECT
         cam.id, cam.company_id, c.company_name,
         COALESCE(
           NULLIF(BTRIM(company_type_config.nama), ''),
           NULLIF(BTRIM(c.company_type), ''),
           NULLIF(BTRIM(c.company_type_kode), '')
         ) AS company_type,
         COALESCE(c.owner_user_id, c.user_id) AS responsible_user_id,
         responsible_user.nama AS responsible_user_name,
         responsible_user.email AS responsible_user_email,
         responsible_user.no_hp AS responsible_user_phone,
         c.is_active AS company_is_active,
         cam.addon_module_id, am.kode AS addon_code, am.nama AS addon_name,
         am.description AS addon_description,
         COALESCE(cam.subscription_billing_cycle, c.subscription_billing_cycle) AS subscription_billing_cycle,
         COALESCE(cam.subscription_started_at, cam.created_at, c.created_at) AS subscription_started_at,
         cam.subscription_amount,
         COALESCE(cam.payment_due_at, c.payment_due_at) AS payment_due_at,
         cam.is_active,
         current_price.final_price AS current_master_price,
         (cam.subscription_amount IS NULL AND current_price.final_price IS NOT NULL) AS amount_from_current_price,
         cam.deactivated_at, cam.created_at, cam.updated_at,
         (cam.is_active = FALSE AND cam.deactivated_at IS NOT NULL AND cam.deactivated_at <= NOW() - (
           SELECT inactive_addon_retention_months * INTERVAL '1 month'
           FROM system.onboarding_settings WHERE id = 1
         )) AS deletion_eligible
       FROM companies.company_addon_modules cam
       JOIN companies.company c ON c.id = cam.company_id
       LEFT JOIN core.users responsible_user
         ON responsible_user.id = COALESCE(c.owner_user_id, c.user_id)
       LEFT JOIN settings.company_types company_type_config
         ON company_type_config.kode = c.company_type_kode
       JOIN master.addon_modules am ON am.id = cam.addon_module_id
       LEFT JOIN LATERAL (
         SELECT p.final_price
         FROM master.pricing_addon_modules p
         WHERE p.addon_module_id = cam.addon_module_id
           AND p.billing_cycle = COALESCE(cam.subscription_billing_cycle, c.subscription_billing_cycle)
           AND p.is_active = TRUE
         ORDER BY p.updated_at DESC
         LIMIT 1
       ) current_price ON TRUE
       ${where}
       ORDER BY cam.created_at DESC, c.company_name ASC, am.nama ASC`,
      params,
    );
    const allowEarlyDelete = process.env.NODE_ENV === "development";
    return result.rows.map((row: any) => ({
      ...row,
      can_delete_permanently: !row.is_active && (allowEarlyDelete || row.deletion_eligible === true),
    }));
  }

  async list(filter: AddonFilter = {}, admin?: AddonAdminScope) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    const search = filter.search?.trim();
    if (search) {
      params.push(`%${search}%`);
      clauses.push(`(c.company_name ILIKE $${params.length} OR company_type_config.nama ILIKE $${params.length} OR c.company_type_kode ILIKE $${params.length} OR am.nama ILIKE $${params.length} OR am.kode ILIKE $${params.length})`);
    }
    if (filter.status === "active") clauses.push("cam.is_active = TRUE");
    if (filter.status === "inactive") clauses.push("cam.is_active = FALSE");
    appendScope(clauses, params, admin);
    return this.queryRows(clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params);
  }

  async getOne(id: string, admin?: AddonAdminScope) {
    const clauses = ["cam.id = $1::uuid"];
    const params: unknown[] = [id];
    appendScope(clauses, params, admin);
    const rows = await this.queryRows(`WHERE ${clauses.join(" AND ")}`, params);
    if (!rows[0]) throw new NotFoundException("Pemasangan Add-on Company tidak ditemukan.");
    return rows[0];
  }

  async setStatus(id: string, isActive: boolean) {
    if (isActive) {
      const company = await this.db.query(
        `SELECT c.is_active FROM companies.company_addon_modules cam
         JOIN companies.company c ON c.id = cam.company_id WHERE cam.id = $1::uuid`, [id],
      );
      if (!company.rowCount) throw new NotFoundException("Pemasangan Add-on Company tidak ditemukan.");
      if (!company.rows[0].is_active) throw new ConflictException("Add-on tidak dapat diaktifkan sebelum Company aktif.");
    }
    const result = await this.db.query(
      `UPDATE companies.company_addon_modules
       SET is_active = $2,
           deactivated_at = CASE WHEN $2 THEN NULL ELSE COALESCE(deactivated_at, NOW()) END,
           subscription_started_at = CASE WHEN $2 THEN NOW() ELSE subscription_started_at END,
           payment_due_at = CASE
             WHEN NOT $2 THEN payment_due_at
             WHEN UPPER(subscription_billing_cycle) = 'YEARLY' THEN NOW() + INTERVAL '1 year'
             WHEN UPPER(subscription_billing_cycle) = 'MONTHLY' THEN NOW() + INTERVAL '1 month'
             ELSE payment_due_at
           END,
           updated_at = NOW()
       WHERE id = $1::uuid
       RETURNING id, is_active, deactivated_at, subscription_started_at, payment_due_at`,
      [id, isActive],
    );
    if (!result.rowCount) throw new NotFoundException("Pemasangan Add-on Company tidak ditemukan.");
    return { ...result.rows[0], can_delete_permanently: !isActive && process.env.NODE_ENV === "development" };
  }

  async remove(id: string) {
    const allowBeforeRetention = process.env.NODE_ENV === "development";
    const retentionResult = await this.db.query(
      `SELECT inactive_addon_retention_months FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
    );
    const retentionMonths = Number(retentionResult.rows[0]?.inactive_addon_retention_months);
    if ((!Number.isInteger(retentionMonths) || retentionMonths < 1) && !allowBeforeRetention) throw new BadRequestException("Masa retensi Add-on belum dikonfigurasi.");

    const effectiveRetentionMonths = Number.isInteger(retentionMonths) && retentionMonths > 0 ? retentionMonths : 1;
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const selected = await client.query(
        `SELECT id, is_active, deactivated_at FROM companies.company_addon_modules WHERE id = $1::uuid FOR UPDATE`, [id],
      );
      const addon = selected.rows[0];
      if (!addon) throw new NotFoundException("Pemasangan Add-on Company tidak ditemukan.");
      if (addon.is_active || !addon.deactivated_at) throw new ConflictException("Nonaktifkan Add-on sebelum menghapusnya.");
      const eligibleResult = await client.query(
        `SELECT $1::timestamptz <= NOW() - ($2::integer * INTERVAL '1 month') AS eligible`,
        [addon.deactivated_at, effectiveRetentionMonths],
      );
      if (!eligibleResult.rows[0]?.eligible && !allowBeforeRetention) {
        throw new ConflictException(`Pemasangan Add-on baru dapat dihapus setelah nonaktif selama ${retentionMonths} bulan.`);
      }
      await client.query(`DELETE FROM companies.company_addon_modules WHERE id = $1::uuid`, [id]);
      await client.query("COMMIT");
      return { id, deleted: true };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}
