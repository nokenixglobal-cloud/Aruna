//==============================================================================
// apps\api\src\system\unit-usaha-initial\unit.usaha.initial.service.ts
//==============================================================================

import {
  Injectable,
  BadRequestException,
  Inject,
} from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class UnitUsahaInitialService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // ============================================================
  // CREATE UNIT USAHA DARI SETUP AWAL
  // ============================================================
  async createFromSetup(
    units: any[],
    userId: string,
    companyId: number | null,
  ) {
    if (!Array.isArray(units) || units.length === 0) {
      throw new BadRequestException(
        "Data unit usaha tidak boleh kosong",
      );
    }

    const createdIds: number[] = [];

    for (const u of units) {
      if (!u.nama_unit) {
        throw new BadRequestException(
          "Nama unit wajib diisi",
        );
      }

      const baseSlug = String(u.nama_unit)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");

      const slug = `${baseSlug}-${Date.now()}`;

      const result = await this.pool.query(
        `
        INSERT INTO unit.unit_usaha
          (
            tenant_id,
            company_id,
            user_id,
            nama_unit,
            alamat_unit,
            logo_unit,
            slug
          )
        VALUES
          ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
        `,
        [
          u.tenant_id ?? null,
          companyId,
          userId,
          u.nama_unit,
          u.alamat_unit ?? null,
          u.logo_unit ?? null,
          slug,
        ],
      );

      const unitId = result.rows[0].id;

      createdIds.push(unitId);

      await this.pool.query(
        `
        INSERT INTO public.user_unit (
          user_id,
          unit_id
        )
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
        `,
        [userId, unitId],
      );
    }

    return {
      success: true,
      unit_ids: createdIds,
    };
  }

  // ============================================================
  // GET — Semua unit usaha milik user
  // ============================================================
  async getByUser(userId: string) {
    if (!userId) {
      throw new BadRequestException(
        "User ID tidak valid",
      );
    }

    const q = await this.pool.query(
      `
      SELECT uu.*
      FROM public.user_unit uu2
      JOIN unit.unit_usaha uu
        ON uu.id = uu2.unit_id
      WHERE uu2.user_id = $1::uuid
      ORDER BY uu.id ASC
      `,
      [userId],
    );

    return q.rows;
  }

  // ============================================================
  // GET — Detail unit usaha
  // ============================================================
  async getOne(id: number) {
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException(
        "ID unit tidak valid",
      );
    }

    const q = await this.pool.query(
      `
      SELECT *
      FROM unit.unit_usaha
      WHERE id = $1
      LIMIT 1
      `,
      [id],
    );

    return q.rows[0] || null;
  }

  // ============================================================
  // UPDATE LOGO UNIT USAHA
  // ============================================================
  async updateLogo(
    unitId: string | number,
    filename: string,
  ) {
    if (!unitId) {
      throw new BadRequestException(
        "unitId wajib",
      );
    }

    if (!filename) {
      throw new BadRequestException(
        "filename wajib",
      );
    }

    const result = await this.pool.query(
      `
      UPDATE unit.unit_usaha
      SET
        logo_unit = $2,
        updated_at = NOW()
      WHERE id = $1
      RETURNING
        id,
        nama_unit,
        logo_unit,
        user_id,
        company_id
      `,
      [Number(unitId), filename],
    );

    return result.rows[0] || null;
  }

  // ============================================================
  // UPDATE DATA UNIT USAHA
  // ============================================================
  async updateUnit(
    id: number,
    data: any,
  ) {
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException(
        "ID unit tidak valid",
      );
    }

    const q = await this.pool.query(
      `
      UPDATE unit.unit_usaha
      SET
        nama_unit = $1,
        alamat_unit = $2,
        logo_unit = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
      `,
      [
        data.nama_unit,
        data.alamat_unit ?? null,
        data.logo_unit ?? null,
        id,
      ],
    );

    return q.rows[0];
  }

  // ============================================================
  // PILIH UNIT USAHA AKTIF
  // ============================================================
  async selectUnit(
    unitId: number,
    userId: string,
  ) {
    if (!unitId || !userId) {
      throw new BadRequestException(
        "Parameter tidak valid",
      );
    }

    const check = await this.pool.query(
      `
      SELECT 1
      FROM public.user_unit
      WHERE user_id = $1::uuid
        AND unit_id = $2
      `,
      [userId, unitId],
    );

    if (check.rows.length === 0) {
      throw new BadRequestException(
        "Unit usaha tidak terdaftar untuk user ini.",
      );
    }

    await this.pool.query(
      `
      UPDATE core.users
      SET
        unit_usaha_id = $1,
        updated_at = NOW()
      WHERE id = $2::uuid
      `,
      [unitId, userId],
    );

    return {
      message: "Unit usaha dipilih",
      unit_usaha_id: unitId,
    };
  }
}