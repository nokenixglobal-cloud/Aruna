//==================================================================
// apps/api/src/system/auth/auth-user/jwt.user.strategy.ts
//==================================================================

import {
  Injectable,
  Inject,
  UnauthorizedException,
} from "@nestjs/common";

import {
  PassportStrategy,
} from "@nestjs/passport";

import {
  Strategy,
  ExtractJwt,
} from "passport-jwt";

import { Pool } from "pg";

import type { Request } from "express";
import { enforceAccessRules } from "../access-rules.policy";

@Injectable()
export class JwtUserStrategy extends PassportStrategy(
  Strategy,
  "jwt-user",
) {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromExtractors([
          // ========================================================
          // COOKIE
          // ========================================================

          (req: Request) => {
            const token =
              req?.cookies?.["jwt-user"];

            if (token) {
              return token;
            }

            return null;
          },

          // ========================================================
          // BEARER TOKEN
          // ========================================================

          ExtractJwt.fromAuthHeaderAsBearerToken(),
        ]),

      ignoreExpiration: false,

      secretOrKey:
        process.env.JWT_USER_SECRET ||
        "SUPER_SECRET_KEY",

      passReqToCallback: true,
    });
  }

async validate(
  req: Request,
  payload: any,
) {





  // ============================================================
  // TOKEN
  // ============================================================

  if (!payload) {
    return null;
  }

  const userId =
    payload?.id ||
    payload?.sub;

  if (!userId) {
    return null;
  }

  // Newer user tokens are backed by a revocable server-side session. Tokens
  // issued before the security migration remain accepted until they expire.
  if (payload?.sid) {
    const session = await this.pool.query(
      `UPDATE security.business_user_sessions
       SET last_seen_at = CASE WHEN last_seen_at < NOW() - INTERVAL '2 minutes' THEN NOW() ELSE last_seen_at END
       WHERE session_id = $1::uuid AND user_id = $2::uuid
         AND revoked_at IS NULL AND expires_at > NOW()
       RETURNING session_id`,
      [String(payload.sid), String(userId)],
    ).catch(() => ({ rows: [] as Array<{ session_id: string }> }));
    if (!session.rows.length) throw new UnauthorizedException("Sesi akun telah berakhir. Silakan masuk kembali.");
  }

  // ============================================================
  // USER + COMPANY
  // ============================================================

  const userResult =
    await this.pool.query(
      `
      SELECT
        u.id,
        u.email,
        u.nama,
        u.no_hp,
        COALESCE(u.tenant_id, tenant_membership.tenant_id) AS tenant_id,
        t.nama AS tenant_name,
        t.slug AS tenant_slug,
        t.logo_url AS tenant_logo,

        u.company_id AS user_company_id,

        u.status_aktif,
        u.status_setup,
        u.has_paid,
        u.is_approved,

        c.id AS company_id,
        c.company_name,
        c.tagline AS company_tagline,
        c.company_type_kode AS company_type,
        c.company_address,

        u.email AS company_email,
        u.no_hp AS company_no_hp,

        c.company_logo

      FROM core.users u
      LEFT JOIN LATERAL (
        SELECT ur.tenant_id
        FROM core.user_roles ur
        LEFT JOIN core.roles tenant_role
          ON tenant_role.id = ur.role_id
        WHERE ur.user_id = u.id
          AND ur.tenant_id IS NOT NULL
        ORDER BY
          CASE WHEN LOWER(COALESCE(tenant_role.name, '')) = 'seller' THEN 0 ELSE 1 END,
          ur.tenant_id
        LIMIT 1
      ) tenant_membership ON TRUE
      LEFT JOIN core.tenants t
        ON t.id = COALESCE(u.tenant_id, tenant_membership.tenant_id)
      LEFT JOIN companies.company c
        ON c.id = u.company_id

      WHERE
        u.id = $1::uuid

      LIMIT 1
      `,
      [userId],
    );


    if (
      userResult.rows.length === 0
    ) {
      throw new UnauthorizedException(
        "User tidak ditemukan.",
      );
    }

    const row =
      userResult.rows[0];

    // ============================================================
    // STATUS AKTIF
    // ============================================================

    const isActive =
      row.status_aktif === true ||
      row.status_aktif === 1 ||
      String(
        row.status_aktif,
      ).toLowerCase() ===
        "true";

    if (!isActive) {
      throw new UnauthorizedException(
        "User tidak aktif.",
      );
    }

    // ============================================================
    // ROLE
    // ============================================================

    const roleResult =
      await this.pool.query(
        `
        SELECT
          r.id,
          r.name,
          r.scope_id,

          rs.name AS scope,
          rs.code AS scope_code,
          rs.description AS scope_description,

          'global' AS role_source,

          NULL::uuid AS company_role_id,
          NULL::uuid AS role_company_id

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
          rs.code AS scope_code,
          rs.description AS scope_description,

          'company' AS role_source,

          cr.id AS company_role_id,
          cr.company_id AS role_company_id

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
        [userId],
      );

    // ============================================================
    // NORMALIZE ROLE
    // ============================================================

    const roles =
      roleResult.rows.map(
        (r) => ({
          id:
            String(r.id),

          name:
            String(r.name || "")
              .trim()
              .toLowerCase(),

          scope_id:
            String(r.scope_id),

          scope:
            String(r.scope || "")
              .trim()
              .toLowerCase(),

          scope_code:
            String(r.scope_code || "")
              .trim()
              .toUpperCase(),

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

          company_id:
            r.role_company_id
              ? String(r.role_company_id)
              : null,
        }),
      );

    // ============================================================
    // PRIMARY SCOPE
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
// UNIT USAHA COMPANY
//
// OWNER:
//   tampilkan SEMUA unit milik company.
//
// USER BIASA:
//   hanya unit tempat user ditempatkan.
// ============================================================

const unitResult =
  primaryRole === "owner" &&
  row.user_company_id
    ? await this.pool.query(
        `
        SELECT
          cu.unit_uuid AS unit_id,
          cu.unit_name AS nama_unit,
          cu.unit_address AS alamat_unit,
          cu.unit_logo AS logo_unit,

          bu.id AS bidang_id,
          bu.nama AS bidang_nama,
          bu.kode AS bidang_kode,
          bu.icon AS bidang_icon

        FROM companies.company_units cu

        LEFT JOIN master.bidang_usaha bu
          ON bu.id =
            cu.bidang_usaha_id

        WHERE
          cu.company_id = $1::uuid
          AND cu.is_active = true

        ORDER BY
          cu.created_at ASC
        `,
        [
          row.user_company_id,
        ],
      )
    : row.user_company_id
      ? await this.pool.query(
          `
          SELECT
            cu.unit_uuid AS unit_id,
            cu.unit_name AS nama_unit,
            cu.unit_address AS alamat_unit,
            cu.unit_logo AS logo_unit,

            bu.id AS bidang_id,
            bu.nama AS bidang_nama,
            bu.kode AS bidang_kode,
            bu.icon AS bidang_icon

          FROM companies.company_manpower mp

          INNER JOIN companies.company_units cu
            ON cu.unit_uuid =
              mp.unit_usaha_id

          LEFT JOIN master.bidang_usaha bu
            ON bu.id =
              cu.bidang_usaha_id

          WHERE
            mp.user_id = $1::uuid
            AND mp.company_id = $2::uuid
            AND mp.penempatan_type = 'unit'
            AND mp.unit_usaha_id IS NOT NULL
            AND cu.company_id = $2::uuid
            AND cu.is_active = true

          ORDER BY
            cu.created_at ASC
          `,
          [
            userId,
            row.user_company_id,
          ],
        )
      : {
          rows: [],
        };

    // ============================================================
    // NORMALIZE UNIT
    // ============================================================

    const unitsMap =
      new Map<string, any>();

    for (
      const r of unitResult.rows
    ) {
      const unitId =
        String(r.unit_id);

      if (
        !unitsMap.has(unitId)
      ) {
        unitsMap.set(
          unitId,
          {
            id:
              r.unit_id,

            nama_unit:
              r.nama_unit,

            alamat_unit:
              r.alamat_unit,

            logo_unit:
              r.logo_unit,

            bidang_usaha: [],
          },
        );
      }

      if (r.bidang_id) {
        const currentUnit =
          unitsMap.get(unitId);

        const alreadyExists =
          currentUnit.bidang_usaha.some(
            (item: any) =>
              String(item.id) ===
              String(r.bidang_id),
          );

        if (
          !alreadyExists
        ) {
          currentUnit.bidang_usaha.push(
            {
              id:
                r.bidang_id,

              nama:
                r.bidang_nama,

              kode:
                r.bidang_kode,

              icon:
                r.bidang_icon ??
                null,
            },
          );
        }
      }
    }

    const units =
      Array.from(
        unitsMap.values(),
      );

    const activeUnit =
      units[0] ?? null;

    // ============================================================
    // FINAL USER
    // ============================================================

    const userContext = {
      id:
        String(row.id),

      sid:
        payload.sid ? String(payload.sid) : null,

      email:
        row.email,

      nama:
        row.nama,

      no_hp:
        row.no_hp ?? null,

      role:
        primaryRole,

      roles,

      scope,

      scopes,

      type:
        "user",

      tenant_id:
        row.tenant_id ?? null,

      tenantId:
        row.tenant_id ?? null,

      tenant:
        row.tenant_id
          ? {
              id:
                String(
                  row.tenant_id,
                ),

              name:
                row.tenant_name ??
                "",

              slug:
                row.tenant_slug ??
                "",

              logo:
                row.tenant_logo ??
                null,
            }
          : null,

      company_id:
        row.user_company_id ?? null,

      unit_uuid:
        activeUnit?.id ?? null,

      status_aktif:
        isActive,

      status_setup:
        row.status_setup,

      has_paid:
        row.has_paid,

      is_approved:
        row.is_approved,

      company:
        row.user_company_id
          ? {
              id:
                String(
                  row.user_company_id,
                ),

              company_name:
                row.company_name ??
                null,

              tagline:
                row.company_tagline ??
                null,

              company_type:
                row.company_type ??
                null,

              company_address:
                row.company_address ??
                null,

              company_email:
                row.company_email ??
                null,

              no_hp:
                row.company_no_hp ??
                null,

              company_logo:
                row.company_logo ??
                null,
            }
          : null,

      units,
    };

    if (scope === "company" && row.user_company_id) {
      const companyRoles = roles.filter((role: Record<string, any>) => role.scope === "company").map((role: Record<string, any>) => String(role.name));
      await enforceAccessRules(this.pool, req, "COMPANY", String(row.user_company_id), companyRoles);
    } else if (scope === "tenant" && row.tenant_id) {
      const tenantRoles = roles.filter((role: Record<string, any>) => role.scope === "tenant").map((role: Record<string, any>) => String(role.name));
      await enforceAccessRules(this.pool, req, "TENANT", String(row.tenant_id), tenantRoles);
    }

    return userContext;
  }
}
