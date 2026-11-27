import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { Pool } from "pg";

type RegionalAdminUser = {
  id?: string;
  scope?: string;
  scopes?: string[];
  isSuperAdmin?: boolean;
  status_aktif?: number | string;
  admin_scope_level?: string;
  admin_province_id?: string | null;
  admin_kabupaten_id?: string | null;
  roles?: Array<string | { scope?: string | null }>;
};

type RegionalAdminRequest = Request & { user?: RegionalAdminUser };

/**
 * Allows system administrators to reach explicitly scoped onboarding routes.
 * Service methods must still filter/check the target record against these IDs.
 */
@Injectable()
export class RegionalAdminGuard implements CanActivate {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RegionalAdminRequest>();
    const user = request.user;
    if (!user?.id) throw new UnauthorizedException("Sesi admin tidak valid.");
    if (user.status_aktif !== undefined && Number(user.status_aktif) !== 1) {
      throw new ForbiddenException("Akun admin tidak aktif.");
    }

    const systemScope =
      String(user.scope ?? "").trim().toLowerCase() === "system" ||
      (Array.isArray(user.scopes) && user.scopes.some((scope) => String(scope).trim().toLowerCase() === "system")) ||
      (Array.isArray(user.roles) && user.roles.some((role) => typeof role !== "string" && String(role.scope ?? "").trim().toLowerCase() === "system"));
    if (!systemScope) throw new ForbiddenException("Akses khusus administrator sistem.");
    if (user.isSuperAdmin === true) return true;

    const level = String(user.admin_scope_level ?? "").trim().toUpperCase();
    const provinceId = String(user.admin_province_id ?? "").trim();
    const kabupatenId = String(user.admin_kabupaten_id ?? "").trim();
    const hasGlobalScope = level === "GLOBAL";
    const hasRegionalScope = (level === "PROVINCE" && Boolean(provinceId))
      || (level === "KABUPATEN" && Boolean(provinceId && kabupatenId));
    if (!hasGlobalScope && !hasRegionalScope) {
      throw new ForbiddenException("Admin belum memiliki penugasan wilayah yang valid.");
    }

    const action = request.method === "GET"
      ? "read"
      : request.method === "POST"
        ? "approve"
        : null;
    if (!action) throw new ForbiddenException("Aksi approval tidak diizinkan.");

    const allowed = await this.hasApprovalPermission(String(user.id), action);
    if (!allowed) {
      throw new ForbiddenException(action === "read"
        ? "Role Anda tidak memiliki izin Lihat untuk menu Approval."
        : "Role Anda tidak memiliki izin Setujui untuk menu Approval.");
    }
    return true;
  }

  private async hasApprovalPermission(userId: string, action: "read" | "approve") {
    const result = await this.db.query(
      `
        SELECT 1
        FROM core.user_roles ur
        INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
        INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
        INNER JOIN core.role_permissions rp ON rp.role_id = r.id
        INNER JOIN core.permissions p ON p.id = rp.permission_id AND p.is_active = TRUE
        INNER JOIN core.menus m ON m.permission_key = p.feature_key
          AND regexp_replace(m.route, '/+$', '') = '/admin/approvals'
          AND m.is_active = TRUE AND m.is_visible = TRUE
        INNER JOIN core.menu_system ms ON ms.menu_id = m.id
        WHERE ur.user_id = $1::uuid
          AND LOWER(TRIM(rs.name)) = 'system'
          AND LOWER(TRIM(p.action)) = $2::text
        LIMIT 1
      `,
      [userId, action],
    );
    return (result.rowCount ?? 0) > 0;
  }
}
