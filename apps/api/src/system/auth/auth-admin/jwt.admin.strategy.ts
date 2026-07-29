//===================================================================
// D:\aruna\apps\api\src\system\auth\auth-admin\jwt.admin.strategy.ts
//===================================================================

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { Pool } from "pg";
import type { Request } from "express";
import * as cookie from "cookie";

@Injectable()
export class JwtAdminStrategy extends PassportStrategy(Strategy, "jwt-admin") {
  private pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

constructor() {
  super({
    jwtFromRequest: ExtractJwt.fromExtractors([
      (req: Request) => {
        if (!req?.headers?.cookie) return null;

        const cookies = cookie.parse(req.headers.cookie);
        return cookies.admin_token ?? null;
      },
    ]),
    secretOrKey: process.env.JWT_ADMIN_SECRET as string,
    ignoreExpiration: false,
  });
}

  async validate(payload: any) {
    const userId = payload?.id || payload?.sub;
    if (!userId) {
      throw new UnauthorizedException("Invalid admin token.");
    }

    // 1️⃣ User aktif
    const userRes = await this.pool.query(
      `
      SELECT id, email, nama
      FROM core.users
      WHERE id = $1
        AND status_aktif = 1
      LIMIT 1
      `,
      [userId]
    );

    if (userRes.rowCount === 0) {
      throw new UnauthorizedException("Admin tidak aktif.");
    }

    // 2️⃣ Role SYSTEM (FINAL)
    const roleRes = await this.pool.query(
      `
      SELECT r.name
      FROM core.user_roles ur
      JOIN core.roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1
        AND r.scope = 'system'
        AND r.is_active = true
      `,
      [userId]
    );

    if (roleRes.rowCount === 0) {
      throw new UnauthorizedException("Bukan admin sistem.");
    }

    return {
      id: userRes.rows[0].id,
      email: userRes.rows[0].email,
      nama: userRes.rows[0].nama,
      roles: roleRes.rows.map((r) => r.name), // ['SUPER_ADMIN', 'DEVELOPER']
      scope: "system",
      type: "admin",
    };
  }
}
