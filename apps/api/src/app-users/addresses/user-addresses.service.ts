//====================================================================
// D:\aruna\apps\api\src\app-users\addresses\user-addresses.service.ts
//====================================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class UserAddressesService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // ===============================
  // GET ADDRESSES
  // ===============================
  async getAddresses(userId: string) {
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
        country,
        latitude,
        longitude,
        is_primary
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, $11, $12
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
        country = COALESCE($10, country),
        latitude = COALESCE($11, latitude),
        longitude = COALESCE($12, longitude),
        is_primary = COALESCE($13, is_primary),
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
        dto.country,
        dto.latitude,
        dto.longitude,
        dto.is_primary,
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
