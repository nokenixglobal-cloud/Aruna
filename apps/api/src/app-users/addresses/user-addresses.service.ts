//===========================================================
// apps\api\src\app-users\addresses\user-addresses.service.ts
//===========================================================

import {
  Injectable,
  Inject,
  BadRequestException,
} from "@nestjs/common";

import { Pool } from "pg";

@Injectable()
export class UserAddressesService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}
  // ===============================
  // GET ADDRESSES
  // ===============================
  async getAddresses(userId: string) {
    // Backfill a primary delivery address for users whose profile was saved
    // before the address book flow existed. Existing primary addresses win.
    await this.pool.query(
      `
      INSERT INTO core.user_addresses (
        user_id, label, recipient_name, phone, address_line,
        city, province, provinsi_id, kabupaten_id, kecamatan_id, desa_id,
        country, is_primary
      )
      SELECT
        u.id,
        'Rumah',
        COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama),
        COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp),
        NULLIF(BTRIM(p.address), ''),
        regency.name,
        province.name,
        p.provinsi_id,
        p.kabupaten_id,
        p.kecamatan_id,
        p.desa_id,
        'Indonesia',
        true
      FROM core.users u
      JOIN core.user_profiles p ON p.user_id = u.id
      LEFT JOIN wilayah.provinsi province ON province.id = p.provinsi_id
      LEFT JOIN wilayah.kabupaten regency ON regency.id = p.kabupaten_id
      WHERE u.id = $1::uuid
        AND NULLIF(BTRIM(p.address), '') IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM core.user_addresses existing
          WHERE existing.user_id = u.id
            AND existing.is_active = true
            AND existing.is_primary = true
        )
      ON CONFLICT DO NOTHING
      `,
      [userId],
    );

    const res = await this.pool.query(
      `
      SELECT *
      FROM core.user_addresses
      WHERE user_id = $1::uuid
        AND is_active = true
      ORDER BY is_primary DESC, created_at DESC
      `,
      [userId]
    );
    return res.rows;
  }

  // ===============================
  // CREATE ADDRESS
  // ===============================
  async createAddress(userId: string, dto: any) {
    // jika alamat utama → reset yang lama
    if (dto.is_primary) {
      await this.pool.query(
        `
        UPDATE core.user_addresses
        SET is_primary = false
        WHERE user_id = $1::uuid
        `,
        [userId]
      );
    }

    const res = await this.pool.query(
      `
      INSERT INTO core.user_addresses (
        user_id,
        label,
        recipient_name,
        phone,
        address_line,
        city,
        province,
        postal_code,
        rt_rw,
        village,
        district,
        delivery_notes,
        provinsi_id,
        kabupaten_id,
        kecamatan_id,
        desa_id,
        country,
        latitude,
        longitude,
        is_primary
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19, $20
      )
      RETURNING *
      `,
      [
        userId,
        dto.label ?? null,
        dto.recipient_name ?? null,
        dto.phone ?? null,
        dto.address_line,
        dto.city ?? null,
        dto.province ?? null,
        dto.postal_code ?? null,
        dto.rt_rw ?? null,
        dto.village ?? null,
        dto.district ?? null,
        dto.delivery_notes ?? null,
        dto.provinsi_id ?? null,
        dto.kabupaten_id ?? null,
        dto.kecamatan_id ?? null,
        dto.desa_id ?? null,
        dto.country ?? "Indonesia",
        dto.latitude ?? null,
        dto.longitude ?? null,
        dto.is_primary ?? false,
      ]
    );

    return res.rows[0];
  }

  // ===============================
  // UPDATE ADDRESS
  // ===============================
  async updateAddress(userId: string, id: string, dto: any) {
    if (dto.is_primary) {
      await this.pool.query(
        `
        UPDATE core.user_addresses
        SET is_primary = false
        WHERE user_id = $1::uuid
        `,
        [userId]
      );
    }

    const res = await this.pool.query(
      `
      UPDATE core.user_addresses
      SET
        label = COALESCE($3, label),
        recipient_name = COALESCE($4, recipient_name),
        phone = COALESCE($5, phone),
        address_line = COALESCE($6, address_line),
        city = COALESCE($7, city),
        province = COALESCE($8, province),
        postal_code = COALESCE($9, postal_code),
        rt_rw = COALESCE($10, rt_rw),
        village = COALESCE($11, village),
        district = COALESCE($12, district),
        delivery_notes = COALESCE($13, delivery_notes),
        country = COALESCE($14, country),
        latitude = COALESCE($15, latitude),
        longitude = COALESCE($16, longitude),
        is_primary = COALESCE($17, is_primary),
        provinsi_id = CASE WHEN $18 THEN $19 ELSE provinsi_id END,
        kabupaten_id = CASE WHEN $20 THEN $21 ELSE kabupaten_id END,
        kecamatan_id = CASE WHEN $22 THEN $23 ELSE kecamatan_id END,
        desa_id = CASE WHEN $24 THEN $25 ELSE desa_id END,
        updated_at = NOW()
      WHERE id = $1::uuid
        AND user_id = $2::uuid
      RETURNING *
      `,
      [
        id,
        userId,
        dto.label,
        dto.recipient_name,
        dto.phone,
        dto.address_line,
        dto.city,
        dto.province,
        dto.postal_code,
        dto.rt_rw,
        dto.village,
        dto.district,
        dto.delivery_notes,
        dto.country,
        dto.latitude,
        dto.longitude,
        dto.is_primary,
        dto.provinsi_id !== undefined,
        dto.provinsi_id ?? null,
        dto.kabupaten_id !== undefined,
        dto.kabupaten_id ?? null,
        dto.kecamatan_id !== undefined,
        dto.kecamatan_id ?? null,
        dto.desa_id !== undefined,
        dto.desa_id ?? null,
      ]
    );

    if (!res.rowCount) {
      throw new BadRequestException("Alamat tidak ditemukan");
    }

    return res.rows[0];
  }

  // ===============================
  // DELETE ADDRESS (SOFT DELETE)
  // ===============================
  async deleteAddress(userId: string, id: string) {
    const res = await this.pool.query(
      `
      UPDATE core.user_addresses
      SET is_active = false, updated_at = NOW()
      WHERE id = $1::uuid
        AND user_id = $2::uuid
      RETURNING id
      `,
      [id, userId]
    );

    if (!res.rowCount) {
      throw new BadRequestException("Alamat tidak ditemukan");
    }

    return { success: true };
  }

  // ===============================
  // SET PRIMARY ADDRESS
  // ===============================
  async setPrimaryAddress(userId: string, id: string) {
    await this.pool.query(
      `
      UPDATE core.user_addresses
      SET is_primary = false
      WHERE user_id = $1::uuid
      `,
      [userId]
    );

    const res = await this.pool.query(
      `
      UPDATE core.user_addresses
      SET is_primary = true, updated_at = NOW()
      WHERE id = $1::uuid
        AND user_id = $2::uuid
      RETURNING *
      `,
      [id, userId]
    );

    if (!res.rowCount) {
      throw new BadRequestException("Alamat tidak ditemukan");
    }

    return res.rows[0];
  }
}
