
/**
 * ================================================================
 * apps/api/src/system/guards/admin.guard.ts
 * ================================================================
 */

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Inject,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";

import type { Request } from "express";
import { Pool } from "pg";

interface AdminRole {
  name?: string | null;
  scope?: string | null;
  level?: string | null;
}

interface AuthenticatedAdmin {
  id?: string;
  user_id?: string;
  admin_id?: string;
  sub?: string;

  scope?: string;
  scopes?: string[];

  role?: string;
  admin_role?: string;
  roles?: Array<string | AdminRole>;

  status_aktif?: number | string;
  type?: string;
  auth_type?: string;

  province_id?: string | null;
  provinsi_id?: string | null;

  isSuperAdmin?: boolean;

  [key: string]: unknown;
}

interface AdminRequest extends Request {
  user?: AuthenticatedAdmin;
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    @Inject("PG_POOL") private readonly db: Pool,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<AdminRequest>();

    const user = req.user;

    // ============================================================
    // 1. VALIDASI AUTENTIKASI
    //
    // req.user harus diisi oleh Passport menggunakan strategi
    // jwt-admin sebelum AdminGuard ini dijalankan.
    // ============================================================

    if (!user) {
      throw new UnauthorizedException(
        "Token admin tidak valid.",
      );
    }

    // ============================================================
    // 2. VALIDASI USER ID
    // ============================================================

    const userId =
      user.id ??
      user.user_id ??
      user.admin_id ??
      user.sub;

    if (
      typeof userId !== "string" ||
      userId.trim() === ""
    ) {
      throw new UnauthorizedException(
        "ID admin tidak ditemukan.",
      );
    }

    // ============================================================
    // 3. VALIDASI STATUS AKTIF
    //
    // JwtAdminStrategy juga memeriksa status user di database.
    // ============================================================

    if (
      user.status_aktif !== undefined &&
      Number(user.status_aktif) !== 1
    ) {
      throw new ForbiddenException(
        "Akun admin tidak aktif.",
      );
    }

    // ============================================================
    // 4. VALIDASI SYSTEM SCOPE
    // ============================================================

    const scope = String(user.scope ?? "")
      .trim()
      .toLowerCase();

    const scopes = Array.isArray(user.scopes)
      ? user.scopes.map((value) =>
          String(value).trim().toLowerCase(),
        )
      : [];

    const roles = Array.isArray(user.roles)
      ? user.roles
      : [];

    const hasSystemRole = roles.some((role) => {
      if (typeof role === "string") {
        return false;
      }

      return (
        String(role.scope ?? "")
          .trim()
          .toLowerCase() === "system"
      );
    });

    const isSystem =
      scope === "system" ||
      scopes.includes("system") ||
      hasSystemRole;

    if (!isSystem) {
      throw new ForbiddenException(
        "Akses khusus admin sistem.",
      );
    }

    const isSuperAdmin =
      user.isSuperAdmin === true ||
      roles.some((role) => {
        if (typeof role === "string") {
          return role.trim().toLowerCase() === "super_admin";
        }
        return (
          String(role.name ?? "").trim().toLowerCase() === "super_admin" &&
          String(role.scope ?? "").trim().toLowerCase() === "system" &&
          String(role.level ?? "").trim().toLowerCase() === "super_admin"
        );
      });

    if (!isSuperAdmin) {
      // Non-super system administrators may view explicitly permitted list
      // resources. Their assigned scope (global, province, or regency) is
      // applied by the service queries below.
      const routePath = req.route?.path
        ? `${String(req.baseUrl ?? "")}/${String(req.route.path)}`
        : "";
      const originalPath = String(req.originalUrl ?? req.url ?? "");
      const rawRequestPath = String(
        /\/admin\//i.test(originalPath) ? originalPath : routePath || originalPath,
      )
        .split("?")[0]
        .replace(/\\/g, "/")
        .replace(/\/{2,}/g, "/")
        .replace(/\/+$/, "");
      // Nest's originalUrl can include a global prefix (for example /api or
      // /api/v1). Resolve the concrete admin route from the final /admin/
      // segment so the same read permission works behind either prefix.
      const adminRouteOffset = rawRequestPath.lastIndexOf("/admin/");
      const requestPath = adminRouteOffset >= 0
        ? rawRequestPath.slice(adminRouteOffset)
        : rawRequestPath.replace(/^\/api(?=\/)/i, "");
      const isSystemBillingRoute = /^\/admin\/system\/billing\/(?:subscriptions|invoices(?:\/[0-9a-f-]{36}(?:\/snapshot)?)?)$/i.test(requestPath);
      const isSystemReceiptsRoute = /^\/admin\/system\/receipts$/i.test(requestPath);
      const isSystemSponsorsRoute = /^\/system\/sponsors(?:\/[0-9a-f-]{36})?$/i.test(requestPath);
      const isSystemSupportersRoute = /^\/system\/supporters(?:\/[0-9a-f-]{36})?$/i.test(requestPath);
      const isSellerPaymentsRoute = /^\/admin\/system\/seller-payments(?:\/.*)?$/i.test(requestPath);
      const isAdminNotificationRoute = /^\/admin\/notifications\/(?:read-state|read|sources(?:\/update)?|preferences\/update)$/i.test(requestPath);
      const isAdminAuditLogRoute = requestPath === "/admin/settings/audit-logs";
      const isAdminSecurityRoute = /^\/admin\/settings\/security\/(?:overview|sessions\/revoke)$/i.test(requestPath);
      const isAdminDataRetentionRoute = requestPath === "/admin/settings/data-retention";
      const systemMenuRoute = isSystemBillingRoute
        ? "/admin/keuangan/langganan-tagihan"
        : isSystemReceiptsRoute
          ? "/admin/keuangan/penerimaan"
        : isSystemSponsorsRoute
          ? "/admin/marketplace/sponsors"
        : isSystemSupportersRoute
          ? "/admin/marketplace/supporters"
        : isSellerPaymentsRoute
          ? "/admin/keuangan/pembayaran-penjual"
        : requestPath === "/admin/dashboard/overview"
        ? "/admin/dashboard"
        : requestPath === "/admin/company-addons"
          || /^\/admin\/company-addons\/[0-9a-f-]{36}$/i.test(requestPath)
          ? "/admin/company-addons"
        : requestPath === "/admin/tenant-company"
        || /^\/admin\/tenant-company\/[0-9a-f-]{36}$/i.test(requestPath)
        || requestPath === "/admin/tenant-company/regions/kabupaten"
        ? "/admin/tenants-company"
        : requestPath === "/admin/tenant-sellers"
          || /^\/admin\/tenant-sellers\/[0-9a-f-]{36}$/i.test(requestPath)
          || requestPath === "/admin/tenant-sellers/regions/kabupaten"
          ? "/admin/tenants-seller"
          : requestPath === "/admin/unit-usaha"
            || /^\/admin\/unit-usaha\/[0-9a-f-]{36}$/i.test(requestPath)
            || requestPath === "/admin/unit-usaha/regions/kabupaten"
            ? "/admin/unit-usaha"
            : requestPath === "/admin/core/users"
              || /^\/admin\/core\/users\/[0-9a-f-]{36}$/i.test(requestPath)
              || requestPath === "/admin/core/users/regions/kabupaten"
              ? "/admin/users"
            : isAdminAuditLogRoute
              ? "/admin/settings/audit-log"
              : isAdminSecurityRoute
                ? "/admin/settings/keamanan"
                : isAdminDataRetentionRoute
                  ? "/admin/settings/retensi-data"
                : null;
      const allowedReadRoute = (["GET", "POST", "PATCH", "PUT", "DELETE"].includes(String(req.method).toUpperCase()) && Boolean(systemMenuRoute))
        || (isAdminNotificationRoute && ["GET", "POST"].includes(String(req.method).toUpperCase()));

      let adminScopeLevel = String(user.admin_scope_level ?? "").trim().toUpperCase();
      let provinceId = String(user.admin_province_id ?? user.province_id ?? "").trim();
      let kabupatenId = String(user.admin_kabupaten_id ?? "").trim();
      let hasValidRegion = adminScopeLevel === "GLOBAL"
        || (adminScopeLevel === "PROVINCE" && Boolean(provinceId))
        || (adminScopeLevel === "KABUPATEN" && Boolean(provinceId && kabupatenId));

      // Scope assignments can be changed after a browser session starts. If
      // the JWT carries no usable assignment, re-read the authoritative row so
      // scoped list and filter requests do not stay broken until token expiry.
      if (!hasValidRegion) {
        const assignment = await this.db.query(
          `SELECT scope_level, province_id, kabupaten_id
           FROM admin.admin_scope_assignments
           WHERE admin_id = $1::uuid
           LIMIT 1`,
          [userId.trim()],
        );
        const currentAssignment = assignment.rows?.[0];
        if (currentAssignment) {
          adminScopeLevel = String(currentAssignment.scope_level ?? "").trim().toUpperCase();
          provinceId = String(currentAssignment.province_id ?? "").trim();
          kabupatenId = String(currentAssignment.kabupaten_id ?? "").trim();
          hasValidRegion = adminScopeLevel === "GLOBAL"
            || (adminScopeLevel === "PROVINCE" && Boolean(provinceId))
            || (adminScopeLevel === "KABUPATEN" && Boolean(provinceId && kabupatenId));
        }
      }

      if (!allowedReadRoute || !hasValidRegion) {
        throw new ForbiddenException(
          "Akses ini hanya tersedia untuk Super Admin atau administrator yang memiliki izin baca dan cakupan yang valid.",
        );
      }

      const method = String(req.method).toUpperCase();
      const permissionAction = method === "POST" ? "create" : method === "PATCH" || method === "PUT" ? "update" : method === "DELETE" ? "delete" : "read";
      const permission = systemMenuRoute ? await this.db.query(
        `
          SELECT 1
          FROM core.user_roles ur
          INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
          INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
          INNER JOIN core.role_permissions rp ON rp.role_id = r.id
          INNER JOIN core.permissions p ON p.id = rp.permission_id AND p.is_active = TRUE
          INNER JOIN core.menus m ON m.permission_key = p.feature_key
            AND regexp_replace(m.route, '/+$', '') = $2::text
            AND m.is_active = TRUE AND m.is_visible = TRUE
          INNER JOIN core.menu_system ms ON ms.menu_id = m.id
          WHERE ur.user_id = $1::uuid
            AND LOWER(TRIM(rs.name)) = 'system'
            AND LOWER(TRIM(p.action)) = $3::text
          LIMIT 1
        `,
        [userId.trim(), systemMenuRoute, permissionAction],
      ) : { rowCount: 1 };

      if (permission.rowCount === 0) {
        const actionLabel = { create: "Tambah", read: "Lihat", update: "Ubah", delete: "Hapus" }[permissionAction];
        throw new ForbiddenException(`Role Anda tidak memiliki izin ${actionLabel} untuk menu ini.`);
      }

      req.user = {
        ...user,
        id: userId.trim(),
        province_id: provinceId,
        provinsi_id: provinceId,
        admin_scope_level: adminScopeLevel,
        admin_province_id: provinceId,
        admin_kabupaten_id: adminScopeLevel === "KABUPATEN" ? kabupatenId : null,
        isSuperAdmin: false,
        scope: "system",
        auth_type: "admin",
        type: "admin",
      };
      return true;
    }

    // ============================================================
    // 5. NORMALISASI IDENTITAS SUPER ADMIN
    // ============================================================

    const provinceId = user.province_id == null || String(user.province_id).trim() === ""
      ? null
      : String(user.province_id).trim();

    req.user = {
      ...user,
      id: userId.trim(),
      province_id: provinceId,
      provinsi_id: provinceId,
      admin_scope_level: "GLOBAL",
      admin_province_id: null,
      admin_kabupaten_id: null,
      isSuperAdmin: true,
      scope: "system",
      auth_type: "admin",
      type: "admin",
    };

    return true;
  }
}
