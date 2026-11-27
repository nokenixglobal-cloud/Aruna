import { BadRequestException, ForbiddenException, Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { Pool } from "pg";
import { DEFAULT_ACCESS_RULES, normalizeAccessRulePolicy } from "../access-rules.policy";

type SecurityScope = "tenant" | "company";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function resolveContextId(scope: SecurityScope, user: Record<string, any>, value: unknown) {
  const requested = String(value ?? "").trim();
  const authenticated = String((scope === "company" ? user.company_id : user.tenant_id ?? user.tenantId) ?? "").trim();
  const contextId = UUID_PATTERN.test(requested) ? requested : authenticated;
  if (!UUID_PATTERN.test(contextId)) {
    throw new BadRequestException("ID konteks bisnis tidak valid. Buka keamanan dari dashboard bisnis yang aktif.");
  }
  return contextId;
}

@Injectable()
export class BusinessSecurityService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private async assertManager(user: Record<string, any>, scope: SecurityScope, contextId: string) {
    const userId = String(user?.id ?? "");
    if (!userId || !contextId) throw new BadRequestException("Konteks keamanan tidak lengkap.");

    const result = scope === "tenant"
      ? await this.db.query(
          `SELECT 1
           FROM core.user_roles ur
           JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
           JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
           WHERE ur.user_id = $1::uuid AND ur.tenant_id = $2::uuid
             AND LOWER(rs.name) = 'tenant'
             AND LOWER(r.name) IN ('owner', 'admin', 'administrator', 'seller')
           LIMIT 1`, [userId, contextId])
      : await this.db.query(
          `SELECT 1
           FROM core.user_roles ur
           LEFT JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
           LEFT JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
           LEFT JOIN core.company_roles cr ON cr.id = ur.company_role_id AND cr.is_active = TRUE
           LEFT JOIN core.role_scopes crs ON crs.id = cr.scope_id AND crs.is_active = TRUE
           WHERE ur.user_id = $1::uuid
             AND (
               (LOWER(rs.name) = 'company' AND LOWER(r.name) IN ('owner', 'admin', 'administrator')
                AND EXISTS (SELECT 1 FROM core.users u WHERE u.id = ur.user_id AND u.company_id = $2::uuid))
               OR
               (LOWER(crs.name) = 'company' AND LOWER(cr.name) IN ('owner', 'admin', 'administrator') AND cr.company_id = $2::uuid)
             )
           LIMIT 1`, [userId, contextId]);

    if (!result.rowCount) throw new ForbiddenException("Pengaturan keamanan hanya dapat diakses pengelola bisnis.");
  }

  async overview(
    user: Record<string, any>,
    scopeInput: unknown,
    contextInput: unknown,
    currentSessionId?: string,
    query: Record<string, unknown> = {},
  ) {
    const scope = String(scopeInput ?? "").toLowerCase() as SecurityScope;
    if (scope !== "tenant" && scope !== "company") throw new BadRequestException("Cakupan keamanan tidak valid.");
    const contextId = resolveContextId(scope, user, contextInput);
    await this.assertManager(user, scope, contextId);

    const contextColumn = scope === "tenant" ? "tenant_id" : "company_id";
    const page = (value: unknown) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
    };
    const sessionsPage = page(query.sessions_page);
    const loginPage = page(query.login_page);
    const limit = 25;
    const [sessionCount, sessions, loginCount, logins] = await Promise.all([
      this.db.query(`SELECT COUNT(*)::int AS total FROM security.business_user_sessions s
        WHERE s.${contextColumn} = $1::uuid AND s.revoked_at IS NULL AND s.expires_at > NOW()`, [contextId]),
      this.db.query(`SELECT s.session_id, s.user_id, COALESCE(u.nama, u.email) AS user_name, u.email,
          s.created_at, s.last_seen_at, s.expires_at, s.ip_address, s.user_agent,
          COALESCE(s.session_id::text = $1::text, FALSE) AS is_current,
          ($1::text IS NULL OR s.session_id::text <> $1::text) AS can_revoke
        FROM security.business_user_sessions s JOIN core.users u ON u.id = s.user_id
        WHERE s.${contextColumn} = $2::uuid AND s.revoked_at IS NULL AND s.expires_at > NOW()
        ORDER BY s.last_seen_at DESC LIMIT $3 OFFSET $4`,
        [currentSessionId ?? null, contextId, limit, (sessionsPage - 1) * limit]),
      this.db.query(`SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE l.succeeded = TRUE)::int AS successful,
          COUNT(*) FILTER (WHERE l.succeeded = FALSE)::int AS failed
        FROM security.business_login_activity l WHERE l.${contextColumn} = $1::uuid`, [contextId]),
      this.db.query(`SELECT l.id, COALESCE(u.nama, l.email_snapshot) AS user_name,
          l.email_snapshot, l.succeeded, l.failure_reason, l.attempted_at, l.ip_address, l.user_agent
        FROM security.business_login_activity l LEFT JOIN core.users u ON u.id = l.user_id
        WHERE l.${contextColumn} = $1::uuid
        ORDER BY l.attempted_at DESC, l.id DESC LIMIT $2 OFFSET $3`,
        [contextId, limit, (loginPage - 1) * limit]),
    ]);
    const sessionTotal = Number(sessionCount.rows[0]?.total ?? 0);
    const loginTotal = Number(loginCount.rows[0]?.total ?? 0);
    return {
      sessions: sessions.rows,
      login_activity: logins.rows,
      summary: {
        successful_logins: Number(loginCount.rows[0]?.successful ?? 0),
        failed_logins: Number(loginCount.rows[0]?.failed ?? 0),
      },
      pagination: {
        sessions: { page: sessionsPage, limit, total: sessionTotal, page_count: Math.max(1, Math.ceil(sessionTotal / limit)) },
        login_activity: { page: loginPage, limit, total: loginTotal, page_count: Math.max(1, Math.ceil(loginTotal / limit)) },
      },
    };
  }

  async auditLogs(user: Record<string, any>, scopeInput: unknown, contextInput: unknown, query: Record<string, unknown> = {}) {
    const scope = String(scopeInput ?? "").toLowerCase() as SecurityScope;
    if (scope !== "tenant" && scope !== "company") throw new BadRequestException("Cakupan audit log tidak valid.");
    const contextId = resolveContextId(scope, user, contextInput);
    await this.assertManager(user, scope, contextId);
    const table = await this.db.query(`SELECT to_regclass('security.business_audit_logs') AS name`);
    if (!table.rows[0]?.name) {
      throw new ServiceUnavailableException("Audit log bisnis belum disiapkan. Jalankan apps/api/scripts/business-audit-log.sql terlebih dahulu.");
    }

    const pageValue = Number(query.page);
    const page = Number.isFinite(pageValue) ? Math.max(1, Math.floor(pageValue)) : 1;
    const limitValue = Number(query.limit);
    const limit = Number.isFinite(limitValue) ? Math.min(100, Math.max(1, Math.floor(limitValue))) : 25;
    const contextType = scope.toUpperCase();
    const params: unknown[] = [contextType, contextId];
    const where = ["a.context_type = $1", "a.context_id = $2::uuid"];
    const keyword = String(query.keyword ?? "").trim();
    if (keyword) {
      params.push(`%${keyword}%`);
      where.push(`(a.actor_name ILIKE $${params.length} OR a.action ILIKE $${params.length} OR a.route ILIKE $${params.length} OR COALESCE(a.object_id, '') ILIKE $${params.length})`);
    }
    const from = String(query.from ?? "").trim();
    if (from) { params.push(from); where.push(`a.occurred_at >= $${params.length}::date`); }
    const to = String(query.to ?? "").trim();
    if (to) { params.push(to); where.push(`a.occurred_at < ($${params.length}::date + INTERVAL '1 day')`); }
    const clause = `WHERE ${where.join(" AND ")}`;
    const count = await this.db.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE a.http_status < 400)::int AS successful,
              COUNT(*) FILTER (WHERE a.http_status >= 400)::int AS needs_review
       FROM security.business_audit_logs a ${clause}`,
      params,
    );
    const rowsParams = [...params, limit, (page - 1) * limit];
    const rows = await this.db.query(
      `SELECT a.id, a.actor_user_id, a.actor_name, a.action, a.route, a.object_id,
              a.http_status, a.ip_address, a.user_agent, a.occurred_at
       FROM security.business_audit_logs a ${clause}
       ORDER BY a.occurred_at DESC, a.id DESC LIMIT $${rowsParams.length - 1} OFFSET $${rowsParams.length}`,
      rowsParams,
    );
    return {
      data: rows.rows,
      page,
      limit,
      total: Number(count.rows[0]?.total ?? 0),
      summary: {
        successful: Number(count.rows[0]?.successful ?? 0),
        needs_review: Number(count.rows[0]?.needs_review ?? 0),
      },
    };
  }

  async getAccessRules(user: Record<string, any>, scopeInput: unknown, contextInput: unknown) {
    const scope = String(scopeInput ?? "").toLowerCase() as SecurityScope;
    if (scope !== "tenant" && scope !== "company") throw new BadRequestException("Cakupan aturan akses tidak valid.");
    const contextId = resolveContextId(scope, user, contextInput);
    await this.assertManager(user, scope, contextId);
    const table = await this.db.query(`SELECT to_regclass('security.access_rules') AS name`);
    if (!table.rows[0]?.name) throw new ServiceUnavailableException("Tabel aturan akses belum tersedia. Jalankan apps/api/scripts/access-rules.sql terlebih dahulu.");

    const contextType = scope.toUpperCase();
    const [policy, roles] = await Promise.all([
      this.db.query(
        `SELECT is_enabled, restricted_roles, start_time, end_time, allow_mobile, allow_desktop, allowed_ips
         FROM security.access_rules WHERE scope_type = $1 AND context_id = $2::uuid LIMIT 1`,
        [contextType, contextId],
      ),
      scope === "tenant"
        ? this.db.query(
            `SELECT LOWER(r.name) AS value, INITCAP(REPLACE(r.name, '_', ' ')) AS label
             FROM core.roles r JOIN core.role_scopes rs ON rs.id = r.scope_id
             WHERE LOWER(rs.name) = 'tenant' AND rs.is_active = TRUE AND r.is_active = TRUE
             ORDER BY label`,
          )
        : this.db.query(
            `SELECT value, INITCAP(REPLACE(value, '_', ' ')) AS label FROM (
               SELECT LOWER(r.name) AS value
               FROM core.roles r JOIN core.role_scopes rs ON rs.id = r.scope_id
               WHERE LOWER(rs.name) = 'company' AND rs.is_active = TRUE AND r.is_active = TRUE
               UNION
               SELECT LOWER(cr.name) AS value FROM core.company_roles cr
               WHERE cr.company_id = $1::uuid AND cr.is_active = TRUE
             ) roles ORDER BY label`,
            [contextId],
          ),
    ]);
    return { rules: policy.rows[0] ?? DEFAULT_ACCESS_RULES, role_options: roles.rows };
  }

  async saveAccessRules(user: Record<string, any>, scopeInput: unknown, contextInput: unknown, input: unknown) {
    const scope = String(scopeInput ?? "").toLowerCase() as SecurityScope;
    if (scope !== "tenant" && scope !== "company") throw new BadRequestException("Cakupan aturan akses tidak valid.");
    const contextId = resolveContextId(scope, user, contextInput);
    await this.assertManager(user, scope, contextId);
    const table = await this.db.query(`SELECT to_regclass('security.access_rules') AS name`);
    if (!table.rows[0]?.name) throw new ServiceUnavailableException("Tabel aturan akses belum tersedia. Jalankan apps/api/scripts/access-rules.sql terlebih dahulu.");
    if (!input || typeof input !== "object") throw new BadRequestException("Data aturan akses tidak valid.");
    const rules = normalizeAccessRulePolicy(input as Record<string, unknown>);
    const options = await this.getAccessRules(user, scope, contextId);
    const allowed = new Set(options.role_options.map((role: { value: string }) => String(role.value).toLowerCase()));
    if (rules.restricted_roles.some((role) => !allowed.has(role))) throw new BadRequestException("Ada role yang tidak tersedia pada cakupan bisnis ini.");

    const result = await this.db.query(
      `INSERT INTO security.access_rules
         (scope_type, context_id, is_enabled, restricted_roles, start_time, end_time,
          allow_mobile, allow_desktop, allowed_ips, created_by, updated_by)
       VALUES ($1, $2::uuid, $3, $4::text[], $5, $6, $7, $8, $9::text[], $10::uuid, $10::uuid)
       ON CONFLICT (scope_type, context_id) DO UPDATE SET
         is_enabled = EXCLUDED.is_enabled, restricted_roles = EXCLUDED.restricted_roles,
         start_time = EXCLUDED.start_time, end_time = EXCLUDED.end_time,
         allow_mobile = EXCLUDED.allow_mobile, allow_desktop = EXCLUDED.allow_desktop,
         allowed_ips = EXCLUDED.allowed_ips, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING is_enabled, restricted_roles, start_time, end_time, allow_mobile, allow_desktop, allowed_ips`,
      [scope.toUpperCase(), contextId, rules.is_enabled, rules.restricted_roles, rules.start_time, rules.end_time,
        rules.allow_mobile, rules.allow_desktop, rules.allowed_ips, user.id ?? null],
    );
    return { success: true, rules: result.rows[0] };
  }

  async revoke(user: Record<string, any>, scopeInput: unknown, contextInput: unknown, sessionInput: unknown) {
    const scope = String(scopeInput ?? "").toLowerCase() as SecurityScope;
    if (scope !== "tenant" && scope !== "company") throw new BadRequestException("Cakupan keamanan tidak valid.");
    const contextId = resolveContextId(scope, user, contextInput);
    const sessionId = String(sessionInput ?? "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      throw new BadRequestException("ID sesi tidak valid.");
    }
    await this.assertManager(user, scope, contextId);
    const contextColumn = scope === "tenant" ? "tenant_id" : "company_id";
    const result = await this.db.query(
      `UPDATE security.business_user_sessions SET revoked_at = NOW()
       WHERE session_id = $1::uuid AND ${contextColumn} = $2::uuid AND revoked_at IS NULL
       RETURNING session_id`, [sessionId, contextId]);
    if (!result.rowCount) throw new ForbiddenException("Sesi tidak ditemukan atau sudah berakhir.");
    return { success: true, session_id: result.rows[0].session_id };
  }
}
