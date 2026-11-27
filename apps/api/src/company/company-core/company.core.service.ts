//=========================================================
// apps\api\src\company\company-core\company.core.service.ts sector_id
//=========================================================

import {
  Injectable,
  Inject,
  BadRequestException,
} from "@nestjs/common";

import { Pool } from "pg";

@Injectable()
export class CompanyCoreService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}
  // =======================================================
  // GET COMPANY BY USER (UNTUK ADMIN / PROFILE / DETAIL)
  // =======================================================
  async getByUser(userId: string) {
    if (!userId) {
      throw new BadRequestException("userId wajib");
    }

    const q = await this.pool.query(`
      SELECT
        c.id,
        c.company_name,
        c.tagline,
        c.company_type_kode,
        c.company_address,
        c.postal_code,
        c.company_email,
        c.no_telp,
        c.company_logo,

        c.provinsi_id,
        c.kabupaten_id,
        c.kecamatan_id,
        c.desa_id,

        p.name  AS provinsi_name,
        k.name  AS kabupaten_name,
        kc.name AS kecamatan_name,
        d.name  AS desa_name,

        c.facebook,
        c.instagram,
        c.tiktok,
        c.website,

        c.status,
        c.created_at,
        c.updated_at

      FROM companies.company c

      LEFT JOIN wilayah.provinsi  p  ON p.id  = c.provinsi_id
      LEFT JOIN wilayah.kabupaten k  ON k.id  = c.kabupaten_id
      LEFT JOIN wilayah.kecamatan kc ON kc.id = c.kecamatan_id
      LEFT JOIN wilayah.desa      d  ON d.id  = c.desa_id

      WHERE c.id = (
        SELECT company_id FROM core.users WHERE id = $1 LIMIT 1
      )
      LIMIT 1
    `, [userId]);


    const company = q.rows[0];
    if (!company) return null;

    // ================= UNITS =================
    const unitsRes = await this.pool.query(
    `
    SELECT 
      u.*,

      p.name  AS provinsi_name,
      k.name  AS kabupaten_name,
      kc.name AS kecamatan_name,
      d.name  AS desa_name,

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', a.id,
              'companyId', a.company_id,
              'accountName', a.account_name,
              'accountType', a.account_type,
              'accountCode', a.account_code,
              'accountHolderName', a.account_holder_name
            )
            ORDER BY a.account_name
          )
          FROM companies.company_unit_bank_accounts ba
          JOIN finance.cash_accounts a
            ON a.id = ba.account_id
          WHERE ba.unit_uuid = u.unit_uuid
        ),
        '[]'
      ) AS bank_accounts,

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', pm.id,
              'name', pm.name,
              'code', pm.code,
              'type', pm.type
            )
            ORDER BY pm.name
          )
          FROM companies.company_unit_payment_methods cupm
          JOIN finance.payment_methods pm
            ON pm.id = cupm.payment_method_id
          WHERE cupm.unit_uuid = u.unit_uuid
        ),
        '[]'
      ) AS payment_methods

    FROM companies.company_units u

    LEFT JOIN wilayah.provinsi  p  ON p.id  = u.provinsi_id
    LEFT JOIN wilayah.kabupaten k  ON k.id  = u.kabupaten_id
    LEFT JOIN wilayah.kecamatan kc ON kc.id = u.kecamatan_id
    LEFT JOIN wilayah.desa      d  ON d.id  = u.desa_id

    WHERE u.company_id = $1
    ORDER BY u.unit_name
    `,
    [company.id]
    );

    for (const unit of unitsRes.rows) {
      const sectorsRes = await this.pool.query(
        `
        SELECT
          cs.bidang_usaha_id AS sector_id,
          bu.icon AS icon,
          COALESCE(
            bu.nama,
            cs.sector_name
          ) AS sector_name
        FROM companies.company_sectors cs
        LEFT JOIN master.bidang_usaha bu
          ON bu.id = cs.bidang_usaha_id
        WHERE cs.unit_uuid = $1
        `,
        [unit.unit_uuid]
      );

      unit.bidang_usaha = sectorsRes.rows || [];
    }

    company.units = unitsRes.rows;

    return company;
  }

  async getIdentity(companyId: string) {
    if (!companyId) throw new BadRequestException("company_id wajib");
    const result = await this.pool.query(`
      SELECT c.id, c.company_name, c.code, c.status, c.company_address, c.postal_code,
             (SELECT cl.nomor FROM companies.company_legalities cl WHERE cl.company_id = c.id AND cl.source_key = 'npwp' AND cl.deleted_at IS NULL LIMIT 1) AS npwp,
             (SELECT cl.nomor FROM companies.company_legalities cl WHERE cl.company_id = c.id AND cl.source_key = 'nib' AND cl.deleted_at IS NULL LIMIT 1) AS nib,
             c.company_email, c.no_telp, c.company_logo, c.company_type_kode,
             ct.nama AS company_type_name, c.tagline,
             c.provinsi_id, p.name AS provinsi_name,
             c.kabupaten_id, k.name AS kabupaten_name,
             c.kecamatan_id, kc.name AS kecamatan_name,
             c.desa_id, d.name AS desa_name,
             c.website, c.instagram, c.facebook, c.tiktok,
             c.is_active, c.legalitas_status, c.tax_status, c.verified_at, c.updated_at,
             c.latitude, c.longitude
      FROM companies.company c
      LEFT JOIN settings.company_types ct ON ct.kode = c.company_type_kode
      LEFT JOIN wilayah.provinsi p ON p.id = c.provinsi_id
      LEFT JOIN wilayah.kabupaten k ON k.id = c.kabupaten_id
      LEFT JOIN wilayah.kecamatan kc ON kc.id = c.kecamatan_id
      LEFT JOIN wilayah.desa d ON d.id = c.desa_id
      WHERE c.id = $1
      LIMIT 1
    `, [companyId]);
    return result.rows[0] ?? null;
  }

  async updateIdentity(companyId: string, dto: any) {
    if (!companyId) throw new BadRequestException("company_id wajib");
    const companyName = String(dto?.company_name ?? "").trim();
    const companyType = String(dto?.company_type_kode ?? "").trim();
    const provinceId = String(dto?.provinsi_id ?? "").trim();
    const kabupatenId = String(dto?.kabupaten_id ?? "").trim();
    const postalCode = String(dto?.postal_code ?? "").trim();
    const latitude = dto?.latitude == null ? null : Number(dto.latitude);
    const longitude = dto?.longitude == null ? null : Number(dto.longitude);
    if ((latitude == null) !== (longitude == null)) {
      throw new BadRequestException("Latitude dan longitude harus diisi bersama.");
    }
    if (latitude != null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) {
      throw new BadRequestException("Latitude harus berada di antara -90 dan 90.");
    }
    if (longitude != null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
      throw new BadRequestException("Longitude harus berada di antara -180 dan 180.");
    }
    if (companyName.length < 2 || !companyType || !provinceId || !kabupatenId || !String(dto?.company_address ?? "").trim() || !/^\d{5}$/.test(postalCode)) {
      throw new BadRequestException("Nama, bentuk badan usaha, alamat, wilayah, dan kode pos 5 digit wajib dilengkapi.");
    }
    const updated = await this.pool.query(`
      UPDATE companies.company SET
        company_name = $2,
        company_type_kode = $3,
        tagline = NULLIF($4, ''),
        company_email = NULLIF($5, ''),
        no_telp = NULLIF($6, ''),
        company_address = NULLIF($7, ''),
        postal_code = $8,
        provinsi_id = $9,
        kabupaten_id = $10,
        kecamatan_id = NULLIF($11, ''),
        desa_id = NULLIF($12, ''),
        website = NULLIF($13, ''),
        instagram = NULLIF($14, ''),
        facebook = NULLIF($15, ''),
        tiktok = NULLIF($16, ''),
        latitude = COALESCE($17, latitude),
        longitude = COALESCE($18, longitude),
        updated_at = NOW()
      WHERE id = $1
      RETURNING id
    `, [
      companyId,
      companyName,
      companyType,
      String(dto?.tagline ?? "").trim(),
      String(dto?.company_email ?? "").trim(),
      String(dto?.no_telp ?? "").trim(),
      String(dto?.company_address ?? "").trim(),
      postalCode,
      provinceId,
      kabupatenId,
      String(dto?.kecamatan_id ?? "").trim(),
      String(dto?.desa_id ?? "").trim(),
      String(dto?.website ?? "").trim(),
      String(dto?.instagram ?? "").trim(),
      String(dto?.facebook ?? "").trim(),
      String(dto?.tiktok ?? "").trim(),
      latitude,
      longitude,
    ]);
    if (!updated.rows.length) throw new BadRequestException("Data perusahaan tidak ditemukan.");
    const company = await this.getIdentity(companyId);
    if (!company) throw new BadRequestException("Data perusahaan tidak ditemukan.");
    return company;
  }

  // =======================================================
  // GET COMPANY BY ID (DETAIL COMPANY)
  // =======================================================
  async getFullCompany(companyId: string) {
    if (!companyId) throw new BadRequestException("company_id wajib");

    // Ambil company core + type
    const companyRes = await this.pool.query(`
      SELECT
        c.*,
        ct.nama AS company_type,

        p.name  AS provinsi_name,
        k.name  AS kabupaten_name,
        kc.name AS kecamatan_name,
        d.name  AS desa_name

      FROM companies.company c
      LEFT JOIN settings.company_types ct ON ct.kode = c.company_type_kode

      LEFT JOIN wilayah_provinsi  p  ON p.id  = c.provinsi_id
      LEFT JOIN wilayah_kabupaten k  ON k.id  = c.kabupaten_id
      LEFT JOIN wilayah_kecamatan kc ON kc.id = c.kecamatan_id
      LEFT JOIN wilayah_desa      d  ON d.id  = c.desa_id

      WHERE c.id = $1
      LIMIT 1
    `, [companyId]);

    const company = companyRes.rows[0];
    if (!company) return null;

    // Ambil units + settings
    const unitsRes = await this.pool.query(`
      SELECT u.unit_uuid,
            u.unit_name,
            u.unit_address,
            u.unit_logo,
            u.slug,
            u.user_id,
            u.is_active,
            u.deactivated_at,
            u.company_deactivated_at,
            us.is_published AS settings_is_published,
            u.created_at,
            u.updated_at
      FROM companies.company_units u
      LEFT JOIN companies.company_unit_settings us
        ON us.unit_uuid = u.unit_uuid
      WHERE u.company_id = $1
      ORDER BY u.unit_name
    `, [companyId]);

    const units = unitsRes.rows;

    // Ambil bidang usaha per unit dari operations.bidang_usaha
    for (const unit of units) {
      const sectorsRes = await this.pool.query(`
        SELECT
          cs.bidang_usaha_id AS sector_id,
          bu.icon AS icon,
          bu.nama AS sector_name
        FROM companies.company_sectors cs
        LEFT JOIN master.bidang_usaha bu
          ON bu.id = cs.bidang_usaha_id
        WHERE cs.unit_uuid = $1
      `, [unit.unit_uuid]);

      unit.bidang_usaha = sectorsRes.rows || [];
    }

    // Assign units ke company
    company.units = units;

    return company;
  }

  // =======================================================
  // UPDATE COMPANY LOGO
  // =======================================================
  async updateCompanyLogo(companyId: string, filename: string) {
    if (!companyId) throw new BadRequestException("companyId wajib");
    if (!filename) throw new BadRequestException("filename wajib");

    const q = await this.pool.query(
      `
      UPDATE companies.company
      SET company_logo = $2,
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, company_name, company_logo, updated_at;
      `,
      [companyId, filename]
    );

    return q.rows[0] || null;
  }

  // =======================================================
  // UPDATE COMPANIES 
  // =======================================================

  async updateCompany(companyId: string, dto: any) {
    if (!companyId) throw new BadRequestException("company_id wajib");

    const q = await this.pool.query(
      `
      UPDATE companies.company SET
        company_name      = COALESCE($2, company_name),
        tagline           = COALESCE($3, tagline),
        company_type_kode = COALESCE($4, company_type_kode),
        company_email     = COALESCE($5, company_email),
        no_telp           = COALESCE($6, no_telp),
        company_address   = COALESCE($7, company_address),
        postal_code       = COALESCE($16, postal_code),
        provinsi_id       = COALESCE($8, provinsi_id),
        kabupaten_id      = COALESCE($9, kabupaten_id),
        kecamatan_id      = COALESCE($10, kecamatan_id),
        desa_id           = COALESCE($11, desa_id),
        facebook          = COALESCE($12, facebook),
        instagram         = COALESCE($13, instagram),
        tiktok            = COALESCE($14, tiktok),
        website           = COALESCE($15, website),
        updated_at        = NOW()
      WHERE id = $1
      RETURNING *;
      `,
      [
        companyId,
        dto.company_name,
        dto.tagline,
        dto.company_type_kode,
        dto.company_email,
        dto.no_telp,
        dto.company_address,
        dto.provinsi_id,
        dto.kabupaten_id,
        dto.kecamatan_id,
        dto.desa_id,
        dto.facebook,
        dto.instagram,
        dto.tiktok,
        dto.website,
        dto.postal_code,
      ]
    );

    return q.rows[0];
  }

  // =======================================================
  // GET TENANT COMPANIES (ADMIN LIST)
  // =======================================================
async getTenantCompanies() {
  const q = await this.pool.query(`
    SELECT
      c.id,
      c.company_name,
      c.company_type_kode,
      c.status,
      c.created_at,

      -- OWNER
      u.id AS owner_id,
      u.nama AS owner_name,

      -- PAYMENT
      COALESCE(SUM(i.amount), 0) AS payment_amount,

      -- UNITS (LIST)
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object(
            'unit_uuid', cu.unit_uuid,
            'unit_name', cu.unit_name
          )
        ) FILTER (WHERE cu.unit_uuid IS NOT NULL),
        '[]'
      ) AS units,

      -- UNIT COUNT
      COUNT(DISTINCT cu.unit_uuid) AS unit_count,

      -- BIDANG (LIST)
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object(
            'sector_id', cs.bidang_usaha_id,
            'sector_name', cs.name,
            'unit_uuid', cs.unit_uuid
          )
        ) FILTER (WHERE cs.bidang_usaha_id IS NOT NULL),
        '[]'
      ) AS bidang_list,

      -- BIDANG COUNT
      COUNT(DISTINCT cs.bidang_usaha_id) AS bidang_count

    FROM companies.company c

    -- OWNER
    LEFT JOIN core.users u
      ON u.id = c.owner_user_id

    -- UNITS
    LEFT JOIN companies.company_units cu
      ON cu.company_id = c.id

    -- BIDANG
    LEFT JOIN companies.company_sectors cs
      ON cs.unit_uuid = cu.unit_uuid

    LEFT JOIN master.bidang_usaha bu
      ON bu.id = cs.bidang_usaha_id

    -- PAYMENT
    LEFT JOIN system.system_invoices i
      ON i.company_id = c.id
     AND i.status = 'paid'

    GROUP BY
      c.id,
      c.company_name,
      c.company_type_kode,
      c.status,
      c.created_at,
      u.id,
      u.nama

    ORDER BY c.created_at DESC;
  `);

  return q.rows;
}

  // =======================================================
  // GET COMPANY BY TENANT (UNTUK DROPDOWN / LIST UI)
  // =======================================================
  async findByTenant(tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException("tenantId wajib");
    }

    const q = await this.pool.query(
      `
      SELECT
        id,
        company_name
      FROM companies.company
      WHERE tenant_id = $1
        AND status = 1
      ORDER BY created_at ASC
      `,
      [tenantId]
    );

    return q.rows;
  }
}
