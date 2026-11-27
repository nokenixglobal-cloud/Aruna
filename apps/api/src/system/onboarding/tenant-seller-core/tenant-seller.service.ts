//==========================================================================
// apps/api/src/system/onboarding/tenant-seller-core/tenant-seller.service.ts
//==========================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class TenantSellerService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async getTenantSellers(query: any, admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const {
      search,
      sector_id,
      status,
      id,
      provinsi_id,
      kabupaten_id,
      kecamatan_id,
      desa_id,
    } = query;

    const params: any[] = [];
    let idx = 1;

    let sql = `
      SELECT
        t.id,
        t.nama,
        owner.email,
        owner.no_hp,
        COALESCE(tenant_bu.nama, unit_sectors.bidang_nama, '-') AS bidang_nama,
        t.bidang_usaha_id,
        t.logo_url,
        t.tagline,
        t.alamat,
        t.alamat_detail,
        t.email AS email_toko,
        t.telepon AS telepon_toko,
        t.subscription_billing_cycle,
        t.subscription_started_at,
        t.subscription_amount,
        t.payment_due_at,

        p.name AS provinsi,
        k.name AS kabupaten,

        t.is_active,
        t.deactivated_at,
        (t.is_active = FALSE AND t.deactivated_at IS NOT NULL AND t.deactivated_at <= NOW() - (
          SELECT inactive_tenant_retention_months * INTERVAL '1 month'
          FROM system.onboarding_settings WHERE id = 1
        )) AS deletion_eligible,
        t.created_at

      FROM core.tenants t

      LEFT JOIN LATERAL (
        SELECT u.email, u.no_hp
        FROM core.user_roles ur
        JOIN core.users u ON u.id = ur.user_id
        WHERE ur.tenant_id = t.id
        ORDER BY u.created_at ASC
        LIMIT 1
      ) owner ON true

      LEFT JOIN master.bidang_usaha tenant_bu
        ON tenant_bu.id = t.bidang_usaha_id

      LEFT JOIN LATERAL (
        SELECT STRING_AGG(DISTINCT bu.nama, ', ' ORDER BY bu.nama) AS bidang_nama
        FROM companies.company c
        JOIN companies.company_units cu ON cu.company_id = c.id
        JOIN companies.company_sectors cs ON cs.unit_uuid = cu.unit_uuid
        JOIN master.bidang_usaha bu ON bu.id = cs.bidang_usaha_id
        WHERE c.tenant_id = t.id
      ) unit_sectors ON true

      LEFT JOIN wilayah.provinsi p
        ON p.id = t.provinsi_id

      LEFT JOIN wilayah.kabupaten k
        ON k.id = t.kabupaten_id

      WHERE 1 = 1
    `;

    // =======================================================
    // SEARCH
    // =======================================================

    if (search?.trim()) {
      sql += `
        AND (
          LOWER(t.nama) LIKE $${idx}
          OR LOWER(owner.email) LIKE $${idx}
        )
      `;

      params.push(
        `%${search.trim().toLowerCase()}%`,
      );

      idx++;
    }

    // =======================================================
    // BIDANG USAHA
    // Frontend mengirim kode bidang usaha
    // =======================================================

    if (
      sector_id &&
      sector_id !== "all"
    ) {
      sql += `
        AND (
          tenant_bu.kode = $${idx}
          OR EXISTS (
          SELECT 1

          FROM companies.company c2

          JOIN companies.company_units cu2
            ON cu2.company_id = c2.id

          JOIN companies.company_sectors cs2
            ON cs2.unit_uuid = cu2.unit_uuid

          JOIN master.bidang_usaha bu2
            ON bu2.id = cs2.bidang_usaha_id

          WHERE c2.tenant_id = t.id
            AND bu2.kode = $${idx}
          )
        )
      `;

      params.push(sector_id);
      idx++;
    }

    if (id) {
      sql += ` AND t.id = $${idx}::uuid `;
      params.push(id);
      idx++;
    }

    // =======================================================
    // STATUS
    // =======================================================

    if (status === "active") {
      sql += `
        AND t.is_active = true
      `;
    }

    if (status === "inactive") {
      sql += `
        AND t.is_active = false
      `;
    }

    // =======================================================
    // WILAYAH
    // =======================================================

    if (provinsi_id) {
      sql += `
        AND t.provinsi_id = $${idx}
      `;

      params.push(provinsi_id);
      idx++;
    }

    if (kabupaten_id) {
      sql += `
        AND t.kabupaten_id = $${idx}
      `;

      params.push(kabupaten_id);
      idx++;
    }

    if (kecamatan_id) {
      sql += `
        AND t.kecamatan_id = $${idx}
      `;

      params.push(kecamatan_id);
      idx++;
    }

    if (desa_id) {
      sql += `
        AND t.desa_id = $${idx}
      `;

      params.push(desa_id);
      idx++;
    }

    // Enforce regional scope in SQL in addition to optional UI filters.
    if (admin?.isSuperAdmin !== true) {
      const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
      const provinceId = String(admin?.admin_province_id ?? "").trim();
      const adminKabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();

      if (scopeLevel === "PROVINCE" && provinceId) {
        sql += ` AND t.provinsi_id = $${idx}::text `;
        params.push(provinceId);
        idx++;
      } else if (scopeLevel === "KABUPATEN" && provinceId && adminKabupatenId) {
        sql += ` AND t.provinsi_id = $${idx}::text AND t.kabupaten_id = $${idx + 1}::text `;
        params.push(provinceId, adminKabupatenId);
        idx += 2;
      } else {
        sql += " AND FALSE ";
      }
    }

    // =======================================================
    // GROUP
    // =======================================================

    sql += `
      ORDER BY t.created_at DESC
    `;

    // =======================================================
    // EXECUTE
    // =======================================================

    const result = await this.dataSource.query(sql, params);
    const allowEarlyDelete = process.env.NODE_ENV === "development";
    return result.map((row: any) => {
      const active = row.is_active === true || row.is_active === 1;
      const deletionEligible = row.deletion_eligible === true;
      return {
        ...row,
        can_delete_permanently: !active && (allowEarlyDelete || deletionEligible),
      };
    });
  }

  async getTenantSellerById(id: string, admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const rows = await this.getTenantSellers({ id }, admin);
    if (!rows[0]) throw new NotFoundException("Tenant seller tidak ditemukan.");
    return rows[0];
  }

  async getTenantSellerKabupatenOptions(admin?: {
    isSuperAdmin?: boolean;
    admin_scope_level?: string;
    admin_province_id?: string | null;
    admin_kabupaten_id?: string | null;
  }) {
    const isSuperAdmin = admin?.isSuperAdmin === true;
    const scopeLevel = String(admin?.admin_scope_level ?? "").trim().toUpperCase();
    const provinceId = String(admin?.admin_province_id ?? "").trim();
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "").trim();
    return this.dataSource.query(
      `
        SELECT id, name
        FROM wilayah.kabupaten
        WHERE $1::boolean
          OR ($2::text = 'PROVINCE' AND provinsi_id = $3::text)
          OR ($2::text = 'KABUPATEN' AND provinsi_id = $3::text AND id = $4::text)
        ORDER BY name ASC
      `,
      [isSuperAdmin, scopeLevel, provinceId, kabupatenId],
    );
  }

  async setTenantSellerStatus(id: string, isActive: boolean) {
    const result = await this.dataSource.query(
      `UPDATE core.tenants
       SET is_active = $2,
           deactivated_at = CASE WHEN $2::boolean THEN NULL ELSE COALESCE(deactivated_at, NOW()) END,
           updated_at = NOW()
       WHERE id = $1::uuid
       RETURNING id, is_active, deactivated_at`,
      [id, isActive],
    );
    if (!result[0]) throw new NotFoundException("Tenant seller tidak ditemukan.");
    return {
      ...result[0],
      can_delete_permanently:
        result[0].is_active === false
        && process.env.NODE_ENV === "development",
    };
  }
}

