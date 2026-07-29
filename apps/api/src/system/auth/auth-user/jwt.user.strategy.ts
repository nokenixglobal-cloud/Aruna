//==================================================================
// D:\aruna\apps\api\src\system\auth\auth-user\jwt-user.strategy.ts
//==================================================================

import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt";
import { Pool } from "pg";
import type { Request } from "express";

@Injectable()
export class JwtUserStrategy extends PassportStrategy(Strategy, "jwt-user") {
  private readonly pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "123456",
    database: process.env.DB_NAME || "aruna_db",
  });

  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.["jwt-user"] || null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_USER_SECRET ||
        process.env.JWT_SECRET ||
        "SUPER_SECRET_KEY",
      passReqToCallback: true, // penting
    });
  }

  async validate(req: Request, payload: any) {
    // 🔓 Jika tidak ada token / token invalid → anggap guest
    if (!payload) return null;

    const userId = payload?.id || payload?.sub;
    if (!userId) return null;

    // ================= USER + COMPANY =================
    const userResult = await this.pool.query(
      `
      SELECT
        u.id,
        u.email,
        u.nama,
        u.no_hp,
        u.tenant_id,
        u.company_id,
        u.status_aktif,
        u.status_setup,
        u.has_paid,
        u.is_approved,
        c.id AS company_id,
        c.company_name,
        c.company_type_kode AS company_type,
        c.company_address,
        u.email AS company_email,
        u.no_hp AS company_no_hp,
        c.company_logo
      FROM core.users u
      LEFT JOIN companies.company c ON c.id = u.company_id
      WHERE u.id = $1::uuid
      LIMIT 1
      `,
      [userId]
    );

    if (userResult.rows.length === 0) return null;

    const row = userResult.rows[0];

    // ================= ROLE =================
    const roleResult = await this.pool.query(
      `
      SELECT r.name, r.level, r.scope
      FROM core.user_roles ur
      JOIN core.roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1
        AND r.is_active = true
      `,
      [userId]
    );

    // Bentuk roles sesuai format yang dibutuhkan UserGuard
    const roles = roleResult.rows.map(r => ({
      name: String(r.name || "").toLowerCase(),
      level: String(r.level || "").toLowerCase(),
      scope: String(r.scope || "").toLowerCase(),
    }));

    // Tentukan scope utama user
    const scope =
      roles.some(r => r.scope === "system")
        ? "system"
        : roles.some(r => r.scope === "tenant")
        ? "tenant"
        : "public";

    // Tentukan role utama (prioritas tertinggi)
    const primaryRole =
      roles.some(r => r.name === "owner")
        ? "owner"
        : roles.some(r => r.name === "seller")
        ? "seller"
        : roles.some(r => r.name === "buyer")
        ? "buyer"
        : roles[0]?.name || "guest";

    // ================= UNIT USAHA =================
    const unitResult = await this.pool.query(
      `
        SELECT
          cu.unit_uuid AS unit_id,
          cu.unit_name AS nama_unit,
          cu.unit_address AS alamat_unit,
          cu.unit_logo AS logo_unit,
          bu.id AS bidang_id,
          bu.nama AS bidang_nama,
          bu.kode AS bidang_kode
        FROM companies.company_units cu
        JOIN companies.unit_users uu ON uu.unit_uuid = cu.unit_uuid
        LEFT JOIN companies.company_sectors cs ON cs.unit_uuid = cu.unit_uuid
        LEFT JOIN operations.bidang_usaha bu ON bu.sector_uuid = cs.sector_uuid
        WHERE uu.user_id = $1::uuid
        ORDER BY cu.created_at ASC
      `,
      [userId]
    );

    const unitsMap = new Map<string, any>();
    for (const r of unitResult.rows) {
      if (!unitsMap.has(r.unit_id)) {
        unitsMap.set(r.unit_id, {
          id: r.unit_id,
          nama_unit: r.nama_unit,
          alamat_unit: r.alamat_unit,
          logo_unit: r.logo_unit,
          bidang_usaha: [],
        });
      }

      if (r.bidang_id) {
        unitsMap.get(r.unit_id).bidang_usaha.push({
          id: r.bidang_id,
          nama: r.bidang_nama,
          kode: r.bidang_kode,
        });
      }
    }

    const units = Array.from(unitsMap.values());
    const activeUnit = units[0] ?? null;

    // ================= FINAL OBJECT =================
    return {
      id: row.id,
      email: row.email,
      nama: row.nama,
      no_hp: row.no_hp,
      role: primaryRole,
      roles,
      type: "user",

      tenant_id: row.tenant_id ?? null,
      tenantId: row.tenant_id ?? null,

      company_id: row.company_id ?? null,

      // 🔥 TAMBAH INI
      unit_uuid: activeUnit?.id ?? null,

      status_aktif:
        row.status_aktif === true ||
        row.status_aktif === 1 ||
        String(row.status_aktif).toLowerCase() === "true",

      status_setup: row.status_setup,
      has_paid: row.has_paid,
      is_approved: row.is_approved,

      company: row.company_id
        ? {
            id: row.company_id,
            company_name: row.company_name,
            company_type: row.company_type,
            company_address: row.company_address,
            company_email: row.company_email,
            no_hp: row.company_no_hp,
            company_logo: row.company_logo,
          }
        : null,

      units,
    };
  }
}
