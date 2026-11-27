import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

type AdminContext = Record<string, unknown>;

function pagination(value: unknown, fallback: number, max: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(1, Math.floor(parsed))) : fallback;
}

@Injectable()
export class AdminAuditLogService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async list(admin: AdminContext, query: Record<string, unknown>) {
    const page = pagination(query.page, 1, 1_000_000);
    const limit = pagination(query.limit, 25, 25);
    const params: any[] = [];
    const where: string[] = [];
    const isSuperAdmin = admin.isSuperAdmin === true;
    const scope = String(admin.admin_scope_level ?? "UNASSIGNED").toUpperCase();
    const provinceId = String(admin.admin_province_id ?? admin.province_id ?? "").trim();
    const kabupatenId = String(admin.admin_kabupaten_id ?? "").trim();

    if (!isSuperAdmin && scope === "PROVINCE") {
      params.push(provinceId);
      where.push(`a.province_id = $${params.length}`);
    } else if (!isSuperAdmin && scope === "KABUPATEN") {
      params.push(provinceId, kabupatenId);
      where.push(`a.province_id = $${params.length - 1} AND a.kabupaten_id = $${params.length}`);
    } else if (!isSuperAdmin && scope !== "GLOBAL") {
      return { data: [], page, limit, total: 0 };
    }

    const keyword = String(query.keyword ?? "").trim();
    if (keyword) {
      params.push(`%${keyword}%`);
      where.push(`(a.actor_name ILIKE $${params.length} OR a.action ILIKE $${params.length} OR a.route ILIKE $${params.length})`);
    }
    const from = String(query.from ?? "").trim();
    if (from) { params.push(from); where.push(`a.occurred_at >= $${params.length}::date`); }
    const to = String(query.to ?? "").trim();
    if (to) { params.push(to); where.push(`a.occurred_at < ($${params.length}::date + INTERVAL '1 day')`); }

    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const count = await this.db.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE a.http_status < 400)::int AS successful,
              COUNT(*) FILTER (WHERE a.http_status >= 400)::int AS needs_review
       FROM system.admin_audit_logs a ${clause}`,
      params,
    );
    params.push(limit, (page - 1) * limit);
    const result = await this.db.query(
      `SELECT a.id, a.actor_user_id, a.actor_name, a.action, a.route, a.object_id, a.scope_level,
              a.province_id, a.kabupaten_id, p.name AS province_name, k.name AS kabupaten_name,
              a.http_status, a.ip_address, a.user_agent, a.occurred_at
       FROM system.admin_audit_logs a
       LEFT JOIN wilayah.provinsi p ON p.id::text = a.province_id
       LEFT JOIN wilayah.kabupaten k ON k.id::text = a.kabupaten_id
       ${clause}
       ORDER BY a.occurred_at DESC, a.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    return {
      data: result.rows,
      page,
      limit,
      total: Number(count.rows[0]?.total ?? 0),
      summary: {
        successful: Number(count.rows[0]?.successful ?? 0),
        needs_review: Number(count.rows[0]?.needs_review ?? 0),
      },
    };
  }
}
