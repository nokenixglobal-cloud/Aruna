//===================================================
// apps\api\src\app-users\profile\profile.service.ts
//===================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { Pool } from "pg";
import * as bcrypt from "bcrypt";

@Injectable()
export class ProfileService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // ================= PROFILE =================
    async getProfile(userId: string) {
    const res = await this.pool.query(
        `
        SELECT
        u.id,
        u.email,
        p.full_name,
        p.phone,
        p.address,
        p.avatar_url
        FROM core.users u
        LEFT JOIN core.user_profiles p ON p.user_id = u.id
        WHERE u.id = $1::uuid
        LIMIT 1
        `,
        [userId]
    );

    return res.rows[0] || null;
    }

async updateProfile(userId: string, dto: any) {
  await this.pool.query(
    `
    INSERT INTO core.user_profiles (
      user_id,
      full_name,
      phone,
      address,
      avatar_url
    )
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (user_id)
    DO UPDATE SET
      full_name  = COALESCE(EXCLUDED.full_name, core.user_profiles.full_name),
      phone      = COALESCE(EXCLUDED.phone, core.user_profiles.phone),
      address    = COALESCE(EXCLUDED.address, core.user_profiles.address),
      avatar_url = COALESCE(EXCLUDED.avatar_url, core.user_profiles.avatar_url),
      updated_at = NOW()
    `,
    [
      userId,
      dto.full_name ?? null,
      dto.phone ?? null,
      dto.address ?? null,
      dto.avatar_url ?? null,
    ]
  );

  return { success: true };
}

  // ================= PREFERENCES =================
  async getPreferences(userId: string) {
    const res = await this.pool.query(
      `
      SELECT
        theme,
        language,
        email_notification,
        promo_notification
      FROM settings.user_preferences
      WHERE user_id = $1::uuid
      `,
      [userId]
    );

    return res.rows[0] || null;
  }

  async updatePreferences(userId: string, dto: any) {
    await this.pool.query(
      `
      UPDATE settings.user_preferences
      SET
        theme = COALESCE($2, theme),
        language = COALESCE($3, language),
        email_notification = COALESCE($4, email_notification),
        promo_notification = COALESCE($5, promo_notification)
      WHERE user_id = $1::uuid
      `,
      [
        userId,
        dto.theme,
        dto.language,
        dto.email_notification,
        dto.promo_notification,
      ]
    );

    return { success: true };
  }

  // ================= PASSWORD =================
  async changePassword(userId: string, dto: any) {
    const res = await this.pool.query(
      `SELECT password FROM core.users WHERE id = $1::uuid`,
      [userId]
    );

    const user = res.rows[0];
    if (!user) throw new BadRequestException("User tidak ditemukan");

    const match = await bcrypt.compare(
      dto.current_password,
      user.password
    );

    if (!match) {
      throw new BadRequestException("Password lama salah");
    }

    const hashed = await bcrypt.hash(dto.new_password, 10);

    await this.pool.query(
      `UPDATE core.users SET password = $2 WHERE id = $1::uuid`,
      [userId, hashed]
    );

    return { success: true };
  }
}
