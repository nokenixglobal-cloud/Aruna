
/**
 * ================================================================
 * apps/api/src/system/auth/auth-admin/admin.auth.service.ts
 * ================================================================
 */

import {
  Injectable,
  UnauthorizedException,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";
import * as argon2 from "argon2";
import { JwtService } from "@nestjs/jwt";
import { randomUUID } from "node:crypto";

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly jwt: JwtService,

    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // ======================================================
  // LOGIN ADMIN BERDASARKAN RBAC SCOPE SYSTEM
  // ======================================================

  private async recordLogin(input: {
    userId?: string | null;
    email: string;
    succeeded: boolean;
    reason?: string;
    ip?: string;
    userAgent?: string;
    provinceId?: string | null;
    kabupatenId?: string | null;
  }) {
    try {
      await this.pool.query(
        `INSERT INTO system.admin_login_activity
           (admin_user_id, email_snapshot, succeeded, failure_reason, ip_address, user_agent, province_id, kabupaten_id)
         VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, $8)`,
        [input.userId ?? null, input.email || "(kosong)", input.succeeded, input.reason ?? null,
          input.ip ?? null, input.userAgent ?? null, input.provinceId ?? null, input.kabupatenId ?? null],
      );
    } catch {
      // Keep login available when the optional admin-settings migration is not installed yet.
    }
  }

  async login(data: any, context: { ip_address?: string; user_agent?: string } = {}) {
    const email =
      typeof data?.email === "string"
        ? data.email.trim()
        : "";

    const password =
      typeof data?.password === "string"
        ? data.password
        : "";

    if (!email || !password) {
      await this.recordLogin({ email, succeeded: false, reason: "missing_credentials", ip: context.ip_address, userAgent: context.user_agent });
      throw new UnauthorizedException(
        "Email dan password wajib diisi",
      );
    }

    // ====================================================
    // CARI AKUN ADMIN AKTIF
    // ====================================================

    const result = await this.pool.query(
      `
      SELECT
        u.id,
        u.email,
        u.nama,
        u.company_id,
        u.province_id,
        u.password_hash,
        u.first_login,
        u.status_aktif
      FROM core.users u
      WHERE
        LOWER(u.email) = LOWER($1)
        AND u.status_aktif = 1
      LIMIT 1
      `,
      [email],
    );

    if (result.rows.length === 0) {
      await this.recordLogin({ email, succeeded: false, reason: "invalid_credentials", ip: context.ip_address, userAgent: context.user_agent });
      throw new UnauthorizedException(
        "Email atau password salah",
      );
    }

    const admin = result.rows[0];

    // ====================================================
    // VALIDASI PASSWORD
    // ====================================================

    if (
      typeof admin.password_hash !== "string" ||
      !admin.password_hash.trim()
    ) {
      await this.recordLogin({ userId: String(admin.id), email: String(admin.email), succeeded: false, reason: "password_unavailable", ip: context.ip_address, userAgent: context.user_agent, provinceId: provinceIdForLog(admin.province_id) });
      throw new UnauthorizedException(
        "Password belum disiapkan. Silakan gunakan fitur pengaturan password.",
      );
    }

    let passwordMatch = false;

    try {
      passwordMatch = await argon2.verify(
        admin.password_hash,
        password,
      );
    } catch {
      await this.recordLogin({ userId: String(admin.id), email: String(admin.email), succeeded: false, reason: "invalid_password_hash", ip: context.ip_address, userAgent: context.user_agent });
      throw new UnauthorizedException(
        "Password akun tidak valid",
      );
    }

    if (!passwordMatch) {
      await this.recordLogin({ userId: String(admin.id), email: String(admin.email), succeeded: false, reason: "invalid_credentials", ip: context.ip_address, userAgent: context.user_agent, provinceId: provinceIdForLog(admin.province_id) });
      throw new UnauthorizedException(
        "Email atau password salah",
      );
    }

    // ====================================================
    // AMBIL SEMUA ROLE SYSTEM AKTIF
    // ====================================================

    const roleRes = await this.pool.query(
      `
      SELECT
        r.id,
        r.name,
        r.level,
        r.scope_id,
        rs.code AS scope_code,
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
        AND rs.is_active = TRUE
        AND r.is_active = TRUE
      ORDER BY
        CASE
          WHEN LOWER(TRIM(r.name)) = 'super_admin'
            AND LOWER(TRIM(r.level)) = 'super_admin'
          THEN 0
          ELSE 1
        END,
        LOWER(TRIM(r.name))
      `,
      [admin.id],
    );

    if (roleRes.rows.length === 0) {
      await this.recordLogin({ userId: String(admin.id), email: String(admin.email), succeeded: false, reason: "not_system_admin", ip: context.ip_address, userAgent: context.user_agent, provinceId: provinceIdForLog(admin.province_id) });
      throw new UnauthorizedException(
        "Akun tidak memiliki akses administrator sistem",
      );
    }

    // ====================================================
    // NORMALISASI PROVINSI
    // ====================================================

    const provinceId =
      admin.province_id == null ||
      String(admin.province_id).trim() === ""
        ? null
        : String(admin.province_id).trim();

    // ====================================================
    // NORMALISASI ROLE
    // ====================================================

    const roles = roleRes.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name || "")
        .trim()
        .toLowerCase(),
      level: String(r.level || "")
        .trim()
        .toLowerCase(),
      scope_id: String(r.scope_id),
      scope: String(r.scope || "")
        .trim()
        .toLowerCase(),
      scope_code: String(r.scope_code || "")
        .trim()
        .toLowerCase(),
      scope_description:
        r.scope_description ?? null,
    }));

    // ====================================================
    // DETEKSI SUPER ADMIN
    // ====================================================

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
      [admin.id],
    );
    const adminScope = adminScopeResult.rows[0] ?? null;
    const scopeLevel = isSuperAdmin
      ? "GLOBAL"
      : String(adminScope?.scope_level ?? "UNASSIGNED").toUpperCase();
    const assignedProvinceId = adminScope?.province_id
      ? String(adminScope.province_id)
      : provinceId;
    const assignedKabupatenId = adminScope?.kabupaten_id
      ? String(adminScope.kabupaten_id)
      : null;

    const sessionId = randomUUID();
    let sessionTracked = false;
    try {
      await this.pool.query(
        `INSERT INTO system.admin_sessions
           (session_id, admin_user_id, expires_at, ip_address, user_agent, province_id, kabupaten_id)
         VALUES ($1::uuid, $2::uuid, NOW() + INTERVAL '7 days', $3, $4, $5, $6)`,
        [sessionId, admin.id, context.ip_address ?? null, context.user_agent ?? null, assignedProvinceId, assignedKabupatenId],
      );
      sessionTracked = true;
    } catch {
      // Existing deployments may install the admin-settings migration after code rollout.
    }
    await this.recordLogin({
      userId: String(admin.id), email: String(admin.email), succeeded: true,
      ip: context.ip_address, userAgent: context.user_agent, provinceId: assignedProvinceId,
      kabupatenId: assignedKabupatenId,
    });

    const primaryRole = roles[0];

    // ====================================================
    // BUAT JWT ADMIN
    // ====================================================

    const token = await this.jwt.signAsync(
      {
        id: String(admin.id),
        sub: String(admin.id),
        email: admin.email,

        role_id: primaryRole.id,
        role: primaryRole.name,
        level: primaryRole.level,

        scope_id: primaryRole.scope_id,
        scope: primaryRole.scope,
        scope_code: primaryRole.scope_code,

        roles,
        isSuperAdmin,
        ...(sessionTracked ? { sid: sessionId } : {}),

        province_id: provinceId,
        provinsi_id: provinceId,
        admin_scope_level: scopeLevel,
        admin_province_id: assignedProvinceId,
        admin_kabupaten_id: assignedKabupatenId,

        type: "admin",
      },
      {
        secret:
          process.env.JWT_ADMIN_SECRET ||
          "ADMIN_SECRET_KEY",
        expiresIn: "7d",
      },
    );

    // ====================================================
    // RESPONSE LOGIN
    // ====================================================

    return {
      token,
      user: {
        id: String(admin.id),
        email: admin.email,
        nama: admin.nama,
        company_id: admin.company_id ?? null,

        role_id: primaryRole.id,
        role: primaryRole.name,
        level: primaryRole.level,

        scope_id: primaryRole.scope_id,
        scope: primaryRole.scope,
        scope_code: primaryRole.scope_code,

        roles,
        isSuperAdmin,

        province_id: provinceId,
        provinsi_id: provinceId,
        admin_scope_level: scopeLevel,
        admin_province_id: assignedProvinceId,
        admin_kabupaten_id: assignedKabupatenId,

        first_login: admin.first_login,
        session_tracking: sessionTracked,
      },
    };
  }

  async logout(user: Record<string, unknown>) {
    const sessionId = String(user.sid ?? "").trim();
    if (sessionId) {
      await this.pool.query(
        `UPDATE system.admin_sessions SET revoked_at = COALESCE(revoked_at, NOW()) WHERE session_id = $1::uuid`,
        [sessionId],
      ).catch(() => undefined);
    }
    return { success: true };
  }
}

function provinceIdForLog(value: unknown): string | null {
  const provinceId = String(value ?? "").trim();
  return provinceId || null;
}
