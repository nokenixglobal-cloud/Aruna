import { BadRequestException, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

type AdminContext = Record<string, unknown>;

function regionWhere(admin: AdminContext, userIdColumn: string, firstParameter = 1) {
  if (admin.isSuperAdmin === true || String(admin.admin_scope_level ?? "").toUpperCase() === "GLOBAL") {
    return { clause: "", params: [] as string[] };
  }
  const scope = String(admin.admin_scope_level ?? "UNASSIGNED").toUpperCase();
  const provinceId = String(admin.admin_province_id ?? admin.province_id ?? "").trim();
  const kabupatenId = String(admin.admin_kabupaten_id ?? "").trim();
  if (scope === "PROVINCE" && provinceId) {
    return { clause: `AND EXISTS (
      SELECT 1 FROM admin.admin_scope_assignments aa
      WHERE aa.admin_id = ${userIdColumn}
        AND aa.scope_level IN ('PROVINCE', 'KABUPATEN')
        AND aa.province_id = $${firstParameter}
    )`, params: [provinceId] };
  }
  if (scope === "KABUPATEN" && provinceId && kabupatenId) {
    return { clause: `AND EXISTS (
      SELECT 1 FROM admin.admin_scope_assignments aa
      WHERE aa.admin_id = ${userIdColumn}
        AND aa.province_id = $${firstParameter}
        AND aa.kabupaten_id = $${firstParameter + 1}
    )`, params: [provinceId, kabupatenId] };
  }
  return { clause: "AND FALSE", params: [] as string[] };
}

function pageNumber(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
}

@Injectable()
export class AdminSecurityService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async overview(
    admin: AdminContext,
    currentSessionId?: string,
    query: Record<string, unknown> = {},
  ) {
    const limit = 25;
    const sessionsPage = pageNumber(query.sessions_page);
    const loginPage = pageNumber(query.login_page);
    const sessionCountScope = regionWhere(admin, "s.admin_user_id");
    const sessionCount = await this.db.query(
      `SELECT COUNT(*)::int AS total
       FROM system.admin_sessions s
       WHERE s.revoked_at IS NULL AND s.expires_at > NOW() ${sessionCountScope.clause}`,
      sessionCountScope.params,
    );
    const sessionRowScope = regionWhere(admin, "s.admin_user_id", 4);
    const sessionLimitIndex = 4 + sessionRowScope.params.length;
    const sessions = await this.db.query(
      `SELECT s.session_id, s.admin_user_id, u.nama AS admin_name, u.email,
              s.created_at, s.last_seen_at, s.expires_at, s.ip_address, s.user_agent,
              (s.session_id::text = $1::text) AS is_current,
              ($2::uuid = s.admin_user_id OR $3::boolean) AS can_revoke
       FROM system.admin_sessions s
       JOIN core.users u ON u.id = s.admin_user_id
       WHERE s.revoked_at IS NULL AND s.expires_at > NOW() ${sessionRowScope.clause}
       ORDER BY s.last_seen_at DESC
       LIMIT $${sessionLimitIndex} OFFSET $${sessionLimitIndex + 1}`,
      [
        currentSessionId ?? null,
        admin.id ?? null,
        admin.isSuperAdmin === true,
        ...sessionRowScope.params,
        limit,
        (sessionsPage - 1) * limit,
      ],
    );

    const loginCountScope = regionWhere(admin, "l.admin_user_id");
    const loginCount = await this.db.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE l.succeeded = TRUE)::int AS successful,
              COUNT(*) FILTER (WHERE l.succeeded = FALSE)::int AS failed
       FROM system.admin_login_activity l
       WHERE TRUE ${loginCountScope.clause}`,
      loginCountScope.params,
    );
    const loginRowScope = regionWhere(admin, "l.admin_user_id");
    const loginLimitIndex = 1 + loginRowScope.params.length;
    const logins = await this.db.query(
      `SELECT l.id, l.admin_user_id, COALESCE(u.nama, l.email_snapshot) AS admin_name,
              l.email_snapshot, l.succeeded, l.failure_reason, l.attempted_at,
              l.ip_address, l.user_agent
       FROM system.admin_login_activity l
       LEFT JOIN core.users u ON u.id = l.admin_user_id
       WHERE TRUE ${loginRowScope.clause}
       ORDER BY l.attempted_at DESC, l.id DESC
       LIMIT $${loginLimitIndex} OFFSET $${loginLimitIndex + 1}`,
      [...loginRowScope.params, limit, (loginPage - 1) * limit],
    );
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

  async revoke(admin: AdminContext, sessionId: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      throw new BadRequestException("ID sesi tidak valid.");
    }
    const adminId = String(admin.id ?? "");
    const isSuperAdmin = admin.isSuperAdmin === true;
    const params: any[] = [sessionId];
    let scope = "";
    if (!isSuperAdmin) {
      params.push(adminId);
      scope = `AND admin_user_id = $2::uuid`;
    }
    const result = await this.db.query(
      `UPDATE system.admin_sessions SET revoked_at = NOW()
       WHERE session_id = $1::uuid AND revoked_at IS NULL ${scope}
       RETURNING session_id`,
      params,
    );
    if (!result.rowCount) throw new ForbiddenException("Sesi tidak ditemukan atau tidak berada dalam cakupan akses Anda.");
    return { success: true, session_id: result.rows[0].session_id };
  }
}
