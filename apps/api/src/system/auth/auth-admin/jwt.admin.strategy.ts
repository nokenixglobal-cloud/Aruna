
/**
 * ================================================================
 * apps/api/src/system/auth/auth-admin/jwt.admin.strategy.ts
 * ================================================================
 */

import {
  Injectable,
  UnauthorizedException,
  Inject,
} from "@nestjs/common";

import { PassportStrategy } from "@nestjs/passport";
import {
  ExtractJwt,
  Strategy,
} from "passport-jwt";

import { Pool } from "pg";
import type { Request } from "express";
import { enforceAccessRules, SYSTEM_ACCESS_CONTEXT } from "../access-rules.policy";
import * as cookie from "cookie";

interface AdminJwtPayload {
  id?: string;
  sub?: string;
  [key: string]: unknown;
}

interface AdminRoleRow {
  id: string;
  name: string | null;
  scope_id: string;
  scope: string | null;
  scope_description: string | null;
  level: string | null;
}

interface NormalizedAdminRole {
  id: string;
  name: string;
  scope_id: string;
  scope: string;
  scope_description: string | null;
  level: string;
}

@Injectable()
export class JwtAdminStrategy extends PassportStrategy(
  Strategy,
  "jwt-admin",
) {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          if (!req?.headers?.cookie) {
            return null;
          }

          const cookies = cookie.parse(
            req.headers.cookie,
          );

          return cookies.admin_token ?? null;
        },

        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),

      ignoreExpiration: false,

      // Harus sama dengan admin.auth.service.ts
      secretOrKey:
        process.env.JWT_ADMIN_SECRET ||
        "ADMIN_SECRET_KEY",

      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: AdminJwtPayload) {
    const userId = payload?.id || payload?.sub;

    if (
      typeof userId !== "string" ||
      userId.trim() === ""
    ) {
      throw new UnauthorizedException(
        "Invalid admin token.",
      );
    }

    const sessionId = typeof payload.sid === "string" ? payload.sid.trim() : "";
    if (sessionId) {
      const sessionResult = await this.pool.query(
        `UPDATE system.admin_sessions
         SET last_seen_at = NOW()
         WHERE session_id = $1::uuid
           AND admin_user_id = $2::uuid
           AND revoked_at IS NULL
           AND expires_at > NOW()
         RETURNING session_id`,
        [sessionId, userId],
      ).catch(() => ({ rows: [] as Array<{ session_id: string }> }));
      if (!sessionResult.rows.length) {
        throw new UnauthorizedException("Sesi administrator telah berakhir. Silakan masuk kembali.");
      }
    }

    // ============================================================
    // USER
    // ============================================================

    const userRes = await this.pool.query(
      `
      SELECT
        u.id,
        u.email,
        u.nama,
        u.company_id,
        u.province_id
      FROM core.users u
      WHERE
        u.id = $1::uuid
        AND u.status_aktif = 1
      LIMIT 1
      `,
      [userId],
    );

    if (userRes.rows.length === 0) {
      throw new UnauthorizedException(
        "Admin tidak aktif atau tidak ditemukan.",
      );
    }

    const user = userRes.rows[0];

    const provinceId =
      user.province_id == null ||
      String(user.province_id).trim() === ""
        ? null
        : String(user.province_id).trim();

    // ============================================================
    // SYSTEM ROLES
    // ============================================================

    const roleRes = await this.pool.query(
      `
      SELECT
        r.id,
        r.name,
        r.scope_id,
        r.level,
        rs.name AS scope,
        rs.description AS scope_description
      FROM core.user_roles ur
      INNER JOIN core.roles r
        ON r.id = ur.role_id
      INNER JOIN core.role_scopes rs
        ON rs.id = r.scope_id
      WHERE
        ur.user_id = $1::uuid
        AND LOWER(TRIM(rs.name)) = 'system'
        AND rs.is_active = true
        AND r.is_active = true
      `,
      [userId],
    );

    if (roleRes.rows.length === 0) {
      throw new UnauthorizedException(
        "Bukan admin sistem.",
      );
    }

    // ============================================================
    // NORMALIZE ROLES
    // ============================================================

    const roles: NormalizedAdminRole[] = (
      roleRes.rows as AdminRoleRow[]
    )
      .map((r) => ({
        id: String(r.id),

        name: String(r.name || "")
          .trim()
          .toLowerCase(),

        scope_id: String(r.scope_id),

        scope: String(r.scope || "")
          .trim()
          .toLowerCase(),

        scope_description:
          r.scope_description ?? null,

        level: String(r.level || "")
          .trim()
          .toLowerCase(),
      }))

      .sort((a, b) => {
        // Prioritaskan Super Admin sebagai role utama.
        const aIsSuperAdmin =
          a.name === "super_admin" &&
          a.scope === "system" &&
          a.level === "super_admin";

        const bIsSuperAdmin =
          b.name === "super_admin" &&
          b.scope === "system" &&
          b.level === "super_admin";

        if (aIsSuperAdmin && !bIsSuperAdmin) {
          return -1;
        }

        if (!aIsSuperAdmin && bIsSuperAdmin) {
          return 1;
        }

        return a.name.localeCompare(b.name);
      });


    // ============================================================
    // SUPER ADMIN
    // ============================================================

    const isSuperAdmin = roles.some(
      (role) =>
        role.name === "super_admin" &&
        role.scope === "system" &&
        role.level === "super_admin",
    );

    const adminScopeResult = await this.pool.query(
      `
      SELECT scope_level, province_id, kabupaten_id,
             created_by_admin_id, updated_by_admin_id
      FROM admin.admin_scope_assignments
      WHERE admin_id = $1::uuid
      LIMIT 1
      `,
      [userId],
    );
    const adminScope = adminScopeResult.rows[0] ?? null;
    const adminScopeLevel = isSuperAdmin
      ? "GLOBAL"
      : String(adminScope?.scope_level ?? "UNASSIGNED").toUpperCase();
    const adminProvinceId = adminScope?.province_id
      ? String(adminScope.province_id)
      : provinceId;
    const adminKabupatenId = adminScope?.kabupaten_id
      ? String(adminScope.kabupaten_id)
      : null;

    // ============================================================
    // FINAL ADMIN USER
    // ============================================================

    const primaryRole = roles[0];

    const adminContext = {
      id: String(user.id),
      sid: sessionId || undefined,
      email: user.email,
      nama: user.nama,
      company_id: user.company_id ?? null,

      // Province ID untuk otorisasi backend Supporters.
      province_id: provinceId,
      provinsi_id: provinceId,
      admin_scope_level: adminScopeLevel,
      admin_province_id: adminProvinceId,
      admin_kabupaten_id: adminKabupatenId,
      admin_created_by_id: adminScope?.created_by_admin_id
        ? String(adminScope.created_by_admin_id)
        : null,

      // Semua role sistem yang aktif.
      roles,

      // Penanda Super Admin.
      isSuperAdmin,

      // Role utama untuk kompatibilitas.
      role: primaryRole?.name ?? "",
      scope: "system",
      type: "admin",
    };
    await enforceAccessRules(this.pool, req, "SYSTEM", SYSTEM_ACCESS_CONTEXT, roles.map((role) => role.name));
    return adminContext;
  }
}
