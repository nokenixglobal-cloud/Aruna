//==================================================================
// apps/api/src/system/auth/auth-user/user.auth.service.ts
//==================================================================

import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";
import * as argon2 from "argon2";
import { JwtService } from "@nestjs/jwt";
import { createHash, randomUUID } from "crypto";
import { PasswordLinkService } from "./password-link.service";
import { NotificationsService } from "../../../notifications/notifications.service";

@Injectable()
export class UserAuthService {
  constructor(
    private readonly jwt: JwtService,

    @Inject("PG_POOL")
    private readonly pool: Pool,

    private readonly passwordLinks: PasswordLinkService,
    private readonly notifications: NotificationsService,
  ) {}

  async requestPasswordReset(emailInput: string) {
    const email = typeof emailInput === "string"
      ? emailInput.trim().toLowerCase()
      : "";
    if (!email) {
      throw new BadRequestException("Email wajib diisi.");
    }

    const client = await this.pool.connect();
    let account: { id: string; nama: string; email: string } | undefined;
    let token: string | undefined;

    try {
      await client.query("BEGIN");
      const result = await client.query(
        `SELECT id, nama, email FROM core.users
         WHERE LOWER(email) = LOWER($1) AND status_aktif = 1
         LIMIT 1`,
        [email],
      );
      account = result.rows[0];

      if (account) {
        const recentRequest = await client.query(
          `SELECT 1 FROM core.password_reset_tokens
           WHERE user_id = $1
             AND purpose = 'forgot_password'
             AND created_at > NOW() - INTERVAL '60 seconds'
           LIMIT 1`,
          [account.id],
        );

        if (!recentRequest.rows.length) {
          token = await this.passwordLinks.createToken(
            client,
            String(account.id),
            "forgot_password",
          );
        } else {
          console.info("[PASSWORD RESET] Request skipped: cooldown is active.");
        }
      } else {
        console.info("[PASSWORD RESET] Request received: no active account matched.");
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    if (account && token) {
      try {
        console.info("[PASSWORD RESET] Active account matched; sending reset link.");
        await this.passwordLinks.sendLink(
          account.email,
          account.nama,
          token,
          "forgot_password",
        );
      } catch (error) {
        console.error("[PASSWORD RESET EMAIL]", error);
      }
    }

    // Jangan membocorkan apakah email terdaftar.
    return {
      message: "Jika email terdaftar, tautan pengaturan password akan dikirim.",
    };
  }

  async setPassword(tokenInput: string, passwordInput: string) {
    const token = typeof tokenInput === "string"
      ? tokenInput.trim()
      : "";
    const password = typeof passwordInput === "string"
      ? passwordInput.trim()
      : "";
    if (!token || !password) {
      throw new BadRequestException("Token dan password baru wajib diisi.");
    }
    if (password.length < 10) {
      throw new BadRequestException("Password minimal 10 karakter.");
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const tokenResult = await client.query(
        `SELECT user_id, purpose FROM core.password_reset_tokens
         WHERE token_hash = $1
           AND used_at IS NULL
           AND expires_at > NOW()
         FOR UPDATE`,
        [tokenHash],
      );
      const reset = tokenResult.rows[0];
      if (!reset) {
        throw new BadRequestException("Tautan tidak valid atau sudah kedaluwarsa.");
      }

      const passwordHash = await argon2.hash(password);
      const updateResult = await client.query(
        `UPDATE core.users
         SET password_hash = $1,
             first_login = false,
             updated_at = NOW()
         WHERE id = $2
         RETURNING id`,
        [passwordHash, reset.user_id],
      );
      if (!updateResult.rows[0]) {
        throw new BadRequestException("Akun tidak ditemukan.");
      }

      await client.query(
        `UPDATE core.password_reset_tokens
         SET used_at = NOW()
         WHERE user_id = $1 AND used_at IS NULL`,
        [reset.user_id],
      );
      await client.query("COMMIT");
      await this.notifications.notifyUser(reset.user_id, "system", {
        title: reset.purpose === "forgot_password" ? "Password berhasil diatur ulang" : "Password akun berhasil dibuat",
        message: "Password akun Anda baru saja diperbarui. Jika bukan Anda yang melakukannya, segera hubungi dukungan.",
        ref_id: reset.user_id,
        ref_type: "password_change",
        url: "/profile/preferensi/preferences",
      });
      return { message: "Password berhasil dibuat. Silakan masuk." };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // ============================================================
  // REGISTER USER
  // ============================================================

  async register(data: any) {
    const email =
      data.email?.trim();

    const password =
      data.password?.trim();

    const nama =
      data.nama?.trim();

    const roleName = (
      data.role || "buyer"
    ).trim().toLowerCase();

    if (
      !email ||
      !password ||
      !nama
    ) {
      throw new BadRequestException(
        "Nama, email, dan password wajib diisi.",
      );
    }

    // ============================================================
    // CEK EMAIL
    // ============================================================

    const exist =
      await this.pool.query(
        `
        SELECT id
        FROM core.users
        WHERE email = $1
        LIMIT 1
        `,
        [email],
      );

    if (
      exist.rows.length > 0
    ) {
      throw new BadRequestException(
        "Email sudah terdaftar.",
      );
    }

    // ============================================================
    // HASH PASSWORD
    //
    // Semua password user menggunakan Argon2.
    // Jangan gunakan crypt()/bcrypt untuk user ini.
    // ============================================================

    const passwordHash =
      await argon2.hash(
        password,
      );

    // ============================================================
    // INSERT USER
    // ============================================================

    const userResult =
      await this.pool.query(
        `
        INSERT INTO core.users (
          nama,
          email,
          password_hash,
          status_setup,
          is_approved,
          has_paid,
          status_aktif
        )
        VALUES (
          $1,
          $2,
          $3,
          0,
          false,
          false,
          1
        )
        RETURNING
          id,
          nama,
          email
        `,
        [
          nama,
          email,
          passwordHash,
        ],
      );

    const userId =
      userResult.rows[0].id;

    // ============================================================
    // INSERT GLOBAL ROLE
    //
    // Register hanya menggunakan core.roles.
    // Company role diberikan melalui Team Access.
    // ============================================================

    await this.pool.query(
      `
      INSERT INTO core.user_roles (
        user_id,
        role_id
      )
      SELECT
        $1,
        r.id
      FROM core.roles r
      WHERE
        LOWER(r.name) = $2
        AND r.is_active = true
      LIMIT 1
      `,
      [
        userId,
        roleName,
      ],
    );

    return {
      message:
        "Registrasi berhasil",

      user:
        userResult.rows[0],
    };
  }

  // ============================================================
  // LOGIN USER
  // ============================================================

  private async recordLoginAttempt(input: {
    userId?: string | null;
    email: string;
    tenantId?: string | null;
    companyId?: string | null;
    succeeded: boolean;
    failureReason?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
  }) {
    // Catat hanya akun yang memang terkait tenant/company. Personal/buyer
    // authentication activity akan ditangani terpisah pada fitur Akun Saya.
    if (!input.tenantId && !input.companyId) return;
    try {
      await this.pool.query(
        `INSERT INTO security.business_login_activity
          (user_id, email_snapshot, tenant_id, company_id, succeeded, failure_reason, ip_address, user_agent)
         VALUES ($1::uuid, $2, $3::uuid, $4::uuid, $5, $6, $7, $8)`,
        [input.userId ?? null, input.email || "(kosong)", input.tenantId ?? null, input.companyId ?? null,
          input.succeeded, input.failureReason ?? null, input.ipAddress ?? null, input.userAgent ?? null],
      );
    } catch (error) {
      // Login harus tetap tersedia jika migrasi keamanan belum diterapkan.
      console.warn("[BUSINESS SECURITY] Login activity was not recorded.", error instanceof Error ? error.message : error);
    }
  }

  async login(data: any, metadata: { ipAddress?: string | null; userAgent?: string | null } = {}) {
    const identifier =
      data.identifier?.trim();

    const password =
      data.password?.trim();

    if (
      !identifier ||
      !password
    ) {
      throw new BadRequestException(
        "Identifier dan password wajib diisi.",
      );
    }

    // ============================================================
    // USER
    // ============================================================

    const q =
      await this.pool.query(
        `
        SELECT
          u.id,
          u.nama,
          u.email,
          u.no_hp,
          u.password_hash,
          u.status_setup,
          u.is_approved,
          u.has_paid,
          COALESCE(u.tenant_id, tenant_membership.tenant_id) AS tenant_id,
          t.nama AS tenant_name,
          t.slug AS tenant_slug,
          t.logo_url AS tenant_logo,
          u.company_id,
          u.status_aktif,
          u.first_login,

          mp.penempatan_type,
          mp.unit_usaha_id,
          mp.jabatan_id

        FROM core.users u
        LEFT JOIN LATERAL (
          SELECT ur.tenant_id
          FROM core.user_roles ur
          LEFT JOIN core.roles tenant_role ON tenant_role.id = ur.role_id
          WHERE ur.user_id = u.id AND ur.tenant_id IS NOT NULL
          ORDER BY CASE WHEN LOWER(COALESCE(tenant_role.name, '')) = 'seller' THEN 0 ELSE 1 END, ur.tenant_id
          LIMIT 1
        ) tenant_membership ON TRUE
        LEFT JOIN core.tenants t
          ON t.id = COALESCE(u.tenant_id, tenant_membership.tenant_id)
        LEFT JOIN companies.company_manpower mp
          ON mp.user_id = u.id
          AND mp.company_id = u.company_id
        WHERE (
          u.email = $1
          OR u.no_hp = $1
          OR u.nama = $1
        )
        AND u.status_aktif = 1
        LIMIT 1
        `,
        [identifier],
      );

    if (
      q.rows.length === 0
    ) {
      throw new UnauthorizedException(
        "User tidak ditemukan.",
      );
    }

    const user =
      q.rows[0];

    if (user.first_login) {
      await this.recordLoginAttempt({ userId: String(user.id), email: user.email, tenantId: user.tenant_id, companyId: user.company_id, succeeded: false, failureReason: "password_not_set", ...metadata });
      throw new UnauthorizedException(
        "Akun belum menyiapkan password. Gunakan tautan pengaturan password dari email atau minta tautan baru.",
      );
    }

    // ============================================================
    // PASSWORD
    //
    // Password user harus Argon2.
    // ============================================================

    if (
      !user.password_hash
    ) {
      await this.recordLoginAttempt({ userId: String(user.id), email: user.email, tenantId: user.tenant_id, companyId: user.company_id, succeeded: false, failureReason: "password_missing", ...metadata });
      throw new UnauthorizedException(
        "Password user belum tersedia.",
      );
    }

    let match = false;

    try {
      match =
        await argon2.verify(
          user.password_hash,
          password,
        );
    } catch {
      match = false;
    }

    if (!match) {
      await this.recordLoginAttempt({ userId: String(user.id), email: user.email, tenantId: user.tenant_id, companyId: user.company_id, succeeded: false, failureReason: "invalid_password", ...metadata });
      throw new UnauthorizedException(
        "Password salah.",
      );
    }

    // ============================================================
    // ROLE
    //
    // Sumber:
    //
    // 1. core.roles
    //    → PUBLIC / TENANT / SYSTEM
    //
    // 2. core.company_roles
    //    → COMPANY
    //
    // Tidak ada hardcode nama role.
    // ============================================================

    const roleRes =
      await this.pool.query(
        `
        SELECT
          r.id,
          r.name,
          r.scope_id,
          rs.name AS scope,
          rs.description AS scope_description,

          'global' AS role_source,

          NULL::uuid AS company_role_id

        FROM core.user_roles ur

        INNER JOIN core.roles r
          ON r.id = ur.role_id

        INNER JOIN core.role_scopes rs
          ON rs.id = r.scope_id

        WHERE
          ur.user_id = $1::uuid
          AND ur.role_id IS NOT NULL
          AND r.is_active = true
          AND rs.is_active = true

        UNION ALL

        SELECT
          cr.id,
          cr.name,
          cr.scope_id,
          rs.name AS scope,
          rs.description AS scope_description,

          'company' AS role_source,

          cr.id AS company_role_id

        FROM core.user_roles ur

        INNER JOIN core.company_roles cr
          ON cr.id = ur.company_role_id

        INNER JOIN core.role_scopes rs
          ON rs.id = cr.scope_id

        WHERE
          ur.user_id = $1::uuid
          AND ur.company_role_id IS NOT NULL
          AND cr.is_active = true
          AND rs.is_active = true
        `,
        [user.id],
      );

    // ============================================================
    // NORMALIZE ROLES
    // ============================================================

    const roles =
      roleRes.rows.map(
        (r) => ({
          id:
            String(
              r.id,
            ),

          name:
            String(
              r.name || "",
            )
              .trim()
              .toLowerCase(),

          scope_id:
            String(
              r.scope_id,
            ),

          scope:
            String(
              r.scope || "",
            )
              .trim()
              .toLowerCase(),

          scope_description:
            r.scope_description ??
            null,

          source:
            r.role_source,

          company_role_id:
            r.company_role_id
              ? String(
                  r.company_role_id,
                )
              : null,
        }),
      );

    // ============================================================
    // PRIMARY SCOPE
    //
    // Prioritas:
    //
    // SYSTEM
    // COMPANY
    // TENANT
    // PUBLIC
    //
    // Scope berasal dari database.
    // Tidak bergantung pada nama OWNER/SELLER/EMPLOYEE.
    // ============================================================

    const scopePriority = [
      "system",
      "company",
      "tenant",
      "public",
    ];

    const scope =
      scopePriority.find(
        (scopeName) =>
          roles.some(
            (role) =>
              role.scope ===
              scopeName,
          ),
      ) ?? "public";

    // ============================================================
    // PRIMARY ROLE
    //
    // Ambil role pertama dari primary scope.
    // Tidak hardcode OWNER / SELLER / BUYER.
    // ============================================================

    const primaryRole =
      roles.find(
        (role) =>
          role.scope ===
          scope,
      )?.name ??
      roles[0]?.name ??
      "guest";

    // ============================================================
    // SCOPES
    // ============================================================

    const scopes =
      Array.from(
        new Set(
          roles.map(
            (role) =>
              role.scope,
          ),
        ),
      );

    // ============================================================
    // JWT
    // ============================================================

    const sessionId = randomUUID();
    let trackedSessionId: string | null = null;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO security.business_user_sessions
          (session_id, user_id, tenant_id, company_id, expires_at, ip_address, user_agent)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, NOW() + INTERVAL '7 days', $5, $6)`,
        [sessionId, String(user.id), user.tenant_id ?? null, user.company_id ?? null, metadata.ipAddress ?? null, metadata.userAgent ?? null],
      );
      await client.query(
        `INSERT INTO security.business_login_activity
          (user_id, email_snapshot, tenant_id, company_id, succeeded, ip_address, user_agent)
         VALUES ($1::uuid, $2, $3::uuid, $4::uuid, TRUE, $5, $6)`,
        [String(user.id), user.email, user.tenant_id ?? null, user.company_id ?? null, metadata.ipAddress ?? null, metadata.userAgent ?? null],
      );
      await client.query("COMMIT");
      trackedSessionId = sessionId;
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      console.warn("[BUSINESS SECURITY] User session was not recorded.", error instanceof Error ? error.message : error);
    } finally {
      client.release();
    }

    const token =
      await this.jwt.signAsync(
        {
          ...(trackedSessionId ? { sid: trackedSessionId } : {}),
          id:
            String(
              user.id,
            ),

          email:
            user.email,

          nama:
            user.nama,

          tenant_id:
            user.tenant_id ??
            null,

          tenant:
            user.tenant_id
              ? {
                  id:
                    String(
                      user.tenant_id,
                    ),

                  name:
                    user.tenant_name ??
                    "",

                  slug:
                    user.tenant_slug ??
                    "",

                  logo:
                    user.tenant_logo ??
                    null,
                }
              : null,

          company_id:
            user.company_id ??
            null,

          placement_type:
            user.penempatan_type ??
            null,

          unit_usaha_id:
            user.unit_usaha_id
              ? String(user.unit_usaha_id)
              : null,

          jabatan_id:
            user.jabatan_id
              ? String(user.jabatan_id)
              : null,

          scope,

          scopes,

          role:
            primaryRole,

          roles,

          type:
            "user",

          status_aktif:
            user.status_aktif,

          status_setup:
            user.status_setup,

          is_approved:
            user.is_approved,

          has_paid:
            user.has_paid,
        },
        {
          secret:
            process.env
              .JWT_USER_SECRET,

          expiresIn:
            "7d",
        },
      );

    // ============================================================
    // RESPONSE
    // ============================================================

    return {
      token,

      user: {
        id:
          String(
            user.id,
          ),

        nama:
          user.nama,

        email:
          user.email,

        no_hp:
          user.no_hp ??
          null,

        tenant_id:
          user.tenant_id ??
          null,

        company_id:
          user.company_id ??
          null,
        placement_type:
          user.penempatan_type ??
          null,

        unit_usaha_id:
          user.unit_usaha_id
            ? String(user.unit_usaha_id)
            : null,

        jabatan_id:
          user.jabatan_id
            ? String(user.jabatan_id)
            : null,
        scope,

        scopes,

        role:
          primaryRole,

        status_aktif:
          user.status_aktif,

        status_setup:
          user.status_setup,

        is_approved:
          user.is_approved,

        has_paid:
          user.has_paid,

        roles,
      },
    };
  }

  async closeSessionFromToken(token?: string | null) {
    if (!token) return;
    try {
      const payload = await this.jwt.verifyAsync<Record<string, unknown>>(token, {
        secret: process.env.JWT_USER_SECRET || "SUPER_SECRET_KEY",
      });
      if (payload?.sid && (payload.id || payload.sub)) {
        await this.pool.query(
          `UPDATE security.business_user_sessions SET revoked_at = COALESCE(revoked_at, NOW())
           WHERE session_id = $1::uuid AND user_id = $2::uuid`,
          [String(payload.sid), String(payload.id ?? payload.sub)],
        ).catch(() => undefined);
      }
    } catch {
      // Logout tetap membersihkan cookie meski token sudah kedaluwarsa.
    }
  }

  // ============================================================
  // VALIDATE PASSWORD
  // ============================================================

  async validateUserPassword(
    userId: string,
    password: string,
  ): Promise<boolean> {
    const q =
      await this.pool.query(
        `
        SELECT
          password_hash
        FROM core.users
        WHERE
          id = $1
        LIMIT 1
        `,
        [userId],
      );

    if (
      q.rows.length === 0 ||
      !q.rows[0].password_hash
    ) {
      return false;
    }

    try {
      return await argon2.verify(
        q.rows[0]
          .password_hash,
        password,
      );
    } catch {
      return false;
    }
  }
}
