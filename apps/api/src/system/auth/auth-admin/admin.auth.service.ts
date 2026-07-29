//===================================================================
// D:\aruna\apps\api\src\system\auth\auth-admin\admin.auth.service.ts
//===================================================================

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { Pool } from "pg";
import * as argon2 from "argon2";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AdminAuthService {
  private pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "123456",
    database: process.env.DB_NAME || "aruna_db",
  });

  constructor(private readonly jwt: JwtService) {
    this.pool.query(`SET search_path TO core, public;`);
  }

  // ======================================================
  // LOGIN ADMIN (SUPER_ADMIN / DEVELOPER) — FINAL
  // ======================================================
  async login(data: any) {
    const email = data.email?.trim();
    const password = data.password?.trim();

    if (!email || !password) {
      throw new UnauthorizedException("Email dan password wajib diisi");
    }

    /**
     * 🔐 Cari user ADMIN via RBAC (ROLE SYSTEM)
     * - users.role TIDAK dipakai
     * - admin ditentukan dari roles.scope = 'system'
     */
    const q = await this.pool.query(
      `
      SELECT
        u.id,
        u.email,
        u.nama,
        u.password_hash,
        r.name AS admin_role
      FROM core.users u
      JOIN core.user_roles ur ON ur.user_id = u.id
      JOIN core.roles r ON r.id = ur.role_id
      WHERE LOWER(u.email) = LOWER($1)
        AND r.scope = 'system'
        AND r.name IN ('SUPER_ADMIN','DEVELOPER')
        AND r.is_active = true
      LIMIT 1
      `,
      [email]
    );

    if (q.rows.length === 0) {
      throw new UnauthorizedException("Bukan admin");
    }

    const admin = q.rows[0];

    const match = await argon2.verify(admin.password_hash, password);
    if (!match) {
      throw new UnauthorizedException("Password salah");
    }

    /**
     * 🎟️ JWT ADMIN
     */
    const token = await this.jwt.signAsync(
      {
        id: String(admin.id),
        email: admin.email,
        role: admin.admin_role, // SUPER_ADMIN / DEVELOPER
        scope: "system",
        type: "admin",
      },
      {
        secret: process.env.JWT_ADMIN_SECRET || "ADMIN_SECRET_KEY",
        expiresIn: "7d",
      }
    );

    return {
      token,
      user: {
        id: String(admin.id),
        email: admin.email,
        nama: admin.nama,
        role: admin.admin_role,
        scope: "system",
      },
    };
  }
}
