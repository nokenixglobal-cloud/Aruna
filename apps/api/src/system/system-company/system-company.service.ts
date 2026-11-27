// ============================================================
// apps/api/src/system/company/system-company.service.ts
// ============================================================

import {
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { Pool } from "pg";
import { UpdateSystemCompanyDto } from "./dto/update-system-company.dto";

@Injectable()
export class SystemCompanyService {
  constructor(
    @Inject("PG_POOL")
    private readonly db: Pool,
  ) {}

  // ============================================================
  // GET SYSTEM COMPANY
  // ============================================================

  async get() {
    const result = await this.db.query(
      `
      SELECT
        sc.id,
        sc.code,
        sc.name,
        sc.logo_url,
        sc.description,
        sc.tagline,
        sc.alamat,
        sc.telepon,
        sc.email,
        sc.website,
        sc.instagram,
        sc.facebook,
        sc.tiktok,
        sc.youtube,
        sc.provinsi_id,
        p.name AS provinsi_name,

        sc.kabupaten_id,
        kab.name AS kabupaten_name,

        sc.kecamatan_id,
        kec.name AS kecamatan_name,

        sc.desa_id,
        d.name AS desa_name,

        sc.is_active,
        sc.created_at,
        sc.updated_at

      FROM system.system_company sc

      LEFT JOIN wilayah.provinsi p
        ON p.id = sc.provinsi_id

      LEFT JOIN wilayah.kabupaten kab
        ON kab.id = sc.kabupaten_id

      LEFT JOIN wilayah.kecamatan kec
        ON kec.id = sc.kecamatan_id

      LEFT JOIN wilayah.desa d
        ON d.id = sc.desa_id

      ORDER BY sc.created_at ASC

      LIMIT 1
      `,
    );

    return result.rows[0] || null;
  }

  // ============================================================
  // GET BY ID
  // ============================================================

  async getById(id: string) {
    const result = await this.db.query(
      `
      SELECT
        sc.id,
        sc.code,
        sc.name,
        sc.logo_url,
        sc.description,
        sc.tagline,
        sc.alamat,
        sc.telepon,
        sc.email,
        sc.website,
        sc.instagram,
        sc.facebook,
        sc.tiktok,
        sc.youtube,

        sc.provinsi_id,
        p.name AS provinsi_name,

        sc.kabupaten_id,
        kab.name AS kabupaten_name,

        sc.kecamatan_id,
        kec.name AS kecamatan_name,

        sc.desa_id,
        d.name AS desa_name,

        sc.is_active,
        sc.created_at,
        sc.updated_at

      FROM system.system_company sc

      LEFT JOIN wilayah.provinsi p
        ON p.id = sc.provinsi_id

      LEFT JOIN wilayah.kabupaten kab
        ON kab.id = sc.kabupaten_id

      LEFT JOIN wilayah.kecamatan kec
        ON kec.id = sc.kecamatan_id

      LEFT JOIN wilayah.desa d
        ON d.id = sc.desa_id

      WHERE sc.id = $1::uuid
      `,
      [id],
    );

    if (!result.rows[0]) {
      throw new NotFoundException(
        "System company tidak ditemukan",
      );
    }

    return result.rows[0];
  }

  // ============================================================
  // UPDATE LOGO
  //
  // Digunakan oleh:
  // POST /upload/system-company-logo/:companyId
  // ============================================================

  async updateLogo(
    id: string,
    logoUrl: string,
  ) {
    const result = await this.db.query(
      `
      UPDATE system.system_company
      SET
        logo_url = $2,
        updated_at = NOW()
      WHERE id = $1::uuid
      RETURNING *
      `,
      [
        id,
        logoUrl,
      ],
    );

    if (!result.rows.length) {
      throw new NotFoundException(
        "System company tidak ditemukan",
      );
    }

    return result.rows[0];
  }

  // ============================================================
  // CREATE / UPDATE
  // ============================================================

  async save(
    data: UpdateSystemCompanyDto,
  ) {
    const existing = await this.db.query(
      `
      SELECT id
      FROM system.system_company
      ORDER BY created_at ASC
      LIMIT 1
      `,
    );

    // ==========================================================
    // CREATE
    // ==========================================================

    if (existing.rows.length === 0) {
      const result = await this.db.query(
        `
        INSERT INTO system.system_company
        (
          code,
          name,
          logo_url,
          description,
          tagline,
          alamat,
          telepon,
          email,
          website,
          instagram,
          facebook,
          tiktok,
          youtube,
          provinsi_id,
          kabupaten_id,
          kecamatan_id,
          desa_id,
          is_active,
          created_at,
          updated_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9,
          $10,
          $11,
          $12,
          $13,
          $14,
          $15,
          $16,
          $17,
          COALESCE($18, true),
          NOW(),
          NOW()
        )
        RETURNING *
        `,
        [
          data.code,
          data.name,
          data.logo_url ?? null,
          data.description ?? null,
          data.tagline ?? null,
          data.alamat ?? null,
          data.telepon ?? null,
          data.email ?? null,
          data.website ?? null,
          data.instagram ?? null,
          data.facebook ?? null,
          data.tiktok ?? null,
          data.youtube ?? null,
          data.provinsi_id ?? null,
          data.kabupaten_id ?? null,
          data.kecamatan_id ?? null,
          data.desa_id ?? null,
          data.is_active ?? true,
        ],
      );

      return {
        success: true,
        message:
          "Identitas system berhasil dibuat",
        data: result.rows[0],
      };
    }

    // ==========================================================
    // UPDATE
    // ==========================================================

    const systemCompanyId =
      existing.rows[0].id;

    const result = await this.db.query(
      `
      UPDATE system.system_company
      SET
        code = $2,
        name = $3,
        logo_url = $4,
        description = $5,
        tagline = $6,
        alamat = $7,
        telepon = $8,
        email = $9,
        website = $10,
        instagram = $11,
        facebook = $12,
        tiktok = $13,
        youtube = $14,
        provinsi_id = $15,
        kabupaten_id = $16,
        kecamatan_id = $17,
        desa_id = $18,
        is_active = $19,
        updated_at = NOW()
      WHERE id = $1::uuid
      RETURNING *
      `,
      [
        systemCompanyId,
        data.code,
        data.name,
        data.logo_url ?? null,
        data.description ?? null,
        data.tagline ?? null,
        data.alamat ?? null,
        data.telepon ?? null,
        data.email ?? null,
        data.website ?? null,
        data.instagram ?? null,
        data.facebook ?? null,
        data.tiktok ?? null,
        data.youtube ?? null,
        data.provinsi_id ?? null,
        data.kabupaten_id ?? null,
        data.kecamatan_id ?? null,
        data.desa_id ?? null,
        data.is_active ?? true,
      ],
    );

    return {
      success: true,
      message:
        "Identitas system berhasil diperbarui",
      data: result.rows[0],
    };
  }

  // ============================================================
  // DELETE
  // ============================================================

  async remove(id: string) {
    const result = await this.db.query(
      `
      DELETE FROM system.system_company
      WHERE id = $1::uuid
      RETURNING id
      `,
      [id],
    );

    if (!result.rows.length) {
      throw new NotFoundException(
        "System company tidak ditemukan",
      );
    }

    return {
      success: true,
      message:
        "Identitas system berhasil dihapus",
    };
  }
}