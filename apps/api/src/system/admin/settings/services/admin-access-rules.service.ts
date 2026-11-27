import { BadRequestException, ForbiddenException, Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { Pool } from "pg";
import { DEFAULT_ACCESS_RULES, normalizeAccessRulePolicy, SYSTEM_ACCESS_CONTEXT } from "../../../auth/access-rules.policy";

type AdminContext = Record<string, any>;

@Injectable()
export class AdminAccessRulesService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private assertSuperAdmin(admin: AdminContext) {
    if (admin.isSuperAdmin !== true) throw new ForbiddenException("Aturan akses System hanya dapat dikelola Super Admin.");
  }

  private async assertTable() {
    const result = await this.db.query(`SELECT to_regclass('security.access_rules') AS name`);
    if (!result.rows[0]?.name) throw new ServiceUnavailableException("Tabel aturan akses belum tersedia. Jalankan apps/api/scripts/access-rules.sql terlebih dahulu.");
  }

  async get(admin: AdminContext) {
    this.assertSuperAdmin(admin);
    await this.assertTable();
    const [policy, roles] = await Promise.all([
      this.db.query(
        `SELECT is_enabled, restricted_roles, start_time, end_time, allow_mobile, allow_desktop, allowed_ips
         FROM security.access_rules WHERE scope_type = 'SYSTEM' AND context_id = $1::uuid LIMIT 1`,
        [SYSTEM_ACCESS_CONTEXT],
      ),
      this.db.query(
        `SELECT LOWER(r.name) AS value, INITCAP(REPLACE(r.name, '_', ' ')) AS label
         FROM core.roles r JOIN core.role_scopes rs ON rs.id = r.scope_id
         WHERE LOWER(rs.name) = 'system' AND rs.is_active = TRUE AND r.is_active = TRUE
           AND LOWER(r.name) <> 'super_admin'
         ORDER BY label`,
      ),
    ]);
    return { rules: policy.rows[0] ?? DEFAULT_ACCESS_RULES, role_options: roles.rows };
  }

  async save(admin: AdminContext, input: unknown) {
    this.assertSuperAdmin(admin);
    await this.assertTable();
    if (!input || typeof input !== "object") throw new BadRequestException("Data aturan akses tidak valid.");
    const rules = normalizeAccessRulePolicy(input as Record<string, unknown>);
    const roleOptions = await this.db.query(
      `SELECT LOWER(r.name) AS value
       FROM core.roles r JOIN core.role_scopes rs ON rs.id = r.scope_id
       WHERE LOWER(rs.name) = 'system' AND rs.is_active = TRUE AND r.is_active = TRUE
         AND LOWER(r.name) <> 'super_admin'`,
    );
    const allowed = new Set(roleOptions.rows.map((row) => String(row.value).toLowerCase()));
    if (rules.restricted_roles.some((role) => !allowed.has(role))) throw new BadRequestException("Ada role yang tidak tersedia pada cakupan System.");

    const result = await this.db.query(
      `INSERT INTO security.access_rules
         (scope_type, context_id, is_enabled, restricted_roles, start_time, end_time,
          allow_mobile, allow_desktop, allowed_ips, created_by, updated_by)
       VALUES ('SYSTEM', $1::uuid, $2, $3::text[], $4, $5, $6, $7, $8::text[], $9::uuid, $9::uuid)
       ON CONFLICT (scope_type, context_id) DO UPDATE SET
         is_enabled = EXCLUDED.is_enabled, restricted_roles = EXCLUDED.restricted_roles,
         start_time = EXCLUDED.start_time, end_time = EXCLUDED.end_time,
         allow_mobile = EXCLUDED.allow_mobile, allow_desktop = EXCLUDED.allow_desktop,
         allowed_ips = EXCLUDED.allowed_ips, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING is_enabled, restricted_roles, start_time, end_time, allow_mobile, allow_desktop, allowed_ips`,
      [SYSTEM_ACCESS_CONTEXT, rules.is_enabled, rules.restricted_roles, rules.start_time, rules.end_time,
        rules.allow_mobile, rules.allow_desktop, rules.allowed_ips, admin.id ?? null],
    );
    return { success: true, rules: result.rows[0] };
  }
}
