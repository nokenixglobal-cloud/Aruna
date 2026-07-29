//==================================================================
// D:\aruna\apps\api\src\system\auth\auth-user\user-auth.service.ts
//==================================================================

import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from "@nestjs/common";
import { Pool } from "pg";
import * as argon2 from "argon2";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class UserAuthService {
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

  // ============================================================
  // REGISTER USER (BUYER / SELLER)
  // ============================================================
  async register(data: any) {
    const email = data.email?.trim();
    const password = data.password?.trim();
    const nama = data.nama?.trim();
    const roleName = (data.role || "buyer").toLowerCase(); // buyer | seller

    if (!email || !password || !nama) {
      throw new BadRequestException("Nama, email, dan password wajib diisi.");
    }

    // cek email
    const exist = await this.pool.query(
      `SELECT id FROM core.users WHERE email = $1 LIMIT 1`,
      [email]
    );

    if (exist.rows.length > 0) {
      throw new BadRequestException("Email sudah terdaftar.");
    }

    const passwordHash = await argon2.hash(password);

    // insert user
    const userResult = await this.pool.query(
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
      VALUES ($1, $2, $3, 0, false, false, 1)
      RETURNING id, nama, email
      `,
      [nama, email, passwordHash]
    );

    const userId = userResult.rows[0].id;

    // insert role (SOURCE OF TRUTH)
    await this.pool.query(
      `
      INSERT INTO core.user_roles (user_id, role_id)
      SELECT $1, id FROM core.roles WHERE name = $2
      `,
      [userId, roleName]
    );

    return {
      message: "Registrasi berhasil",
      user: userResult.rows[0],
    };
  }

  // ============================================================
  // LOGIN USER (ROLE DITENTUKAN DI JWT STRATEGY)
  // ============================================================
  async login(data: any) {
    const identifier = data.identifier?.trim();
    const password = data.password?.trim();

    if (!identifier || !password) {
      throw new BadRequestException("Identifier dan password wajib diisi.");
    }

    const q = await this.pool.query(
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
        u.tenant_id
      FROM core.users u
      WHERE (u.email = $1 OR u.no_hp = $1 OR u.nama = $1)
        AND u.status_aktif = 1
      LIMIT 1
      `,
      [identifier]
    );

    if (q.rows.length === 0) {
      throw new UnauthorizedException("User tidak ditemukan.");
    }

    const user = q.rows[0];

    const match = await argon2.verify(user.password_hash, password);
    if (!match) {
      throw new UnauthorizedException("Password salah.");
    }

    // 🔥 AMBIL ROLE DARI DB
    const roleRes = await this.pool.query(
      `
      SELECT r.name, r.level, r.scope
      FROM core.user_roles ur
      JOIN core.roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1
      `,
      [user.id]
    );

    const roles = roleRes.rows.map(r => ({
      name: r.name,
      level: r.level,
      scope: r.scope,
    }));

    const token = await this.jwt.signAsync(
      {
        id: String(user.id),
        email: user.email,
        tenant_id: user.tenant_id,
        status_setup: user.status_setup,
        is_approved: user.is_approved,
        has_paid: user.has_paid,
        type: "user",
        roles, // ✅ INI KUNCI UTAMA
      },
      {
        secret: process.env.JWT_USER_SECRET,
        expiresIn: "7d",
      }
    );

    return {
      token,
      user: {
        id: String(user.id),
        nama: user.nama,
        email: user.email,
        status_setup: user.status_setup,
        is_approved: user.is_approved,
        has_paid: user.has_paid,
        tenant_id: user.tenant_id,
        roles,
      },
    };
  }


  // ============================================================
  // VALIDATE PASSWORD (UTILITY)
  // ============================================================
  async validateUserPassword(
    userId: string,
    password: string
  ): Promise<boolean> {
    const q = await this.pool.query(
      `SELECT password_hash FROM core.users WHERE id = $1 LIMIT 1`,
      [userId]
    );

    if (q.rows.length === 0) return false;
    return argon2.verify(q.rows[0].password_hash, password);
  }
}
