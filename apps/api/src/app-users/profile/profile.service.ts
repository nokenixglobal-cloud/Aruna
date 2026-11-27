//===================================================
// apps\api\src\app-users\profile\profile.service.ts
//===================================================

import {
  Injectable,
  Inject,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";

import { Pool } from "pg";
import * as bcrypt from "bcrypt";
import { NotificationsService } from "../../notifications/notifications.service";

function formatDateOnly(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  let year: number;
  let month: number;
  let day: number;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new BadRequestException("Tanggal lahir tidak valid.");
    }
    // PostgreSQL DATE values can be parsed by pg as a JS Date at UTC midnight.
    year = value.getUTCFullYear();
    month = value.getUTCMonth() + 1;
    day = value.getUTCDate();
  } else if (typeof value === "string") {
    const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
    if (!match) {
      throw new BadRequestException("Tanggal lahir harus menggunakan format YYYY-MM-DD.");
    }
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    throw new BadRequestException("Format tanggal lahir tidak valid.");
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    throw new BadRequestException("Tanggal lahir tidak valid.");
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

@Injectable()
export class ProfileService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
    private readonly notifications: NotificationsService,
  ) {}

  // ================= PROFILE =================
    async getProfile(userId: string) {
    const res = await this.pool.query(
        `
        SELECT
          u.id,
          u.email,
          COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama) AS full_name,
          COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp) AS phone,
          COALESCE(NULLIF(BTRIM(p.address), ''), primary_address.address_line) AS address,
          p.avatar_url,
          p.provinsi_id,
          p.kabupaten_id,
          p.kecamatan_id,
          p.desa_id,
          p.tempat_lahir,
          TO_CHAR(p.tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
          p.nik,
          p.npwp,
          province.name AS provinsi_name,
          regency.name AS kabupaten_name,
          district.name AS kecamatan_name,
          village.name AS desa_name
        FROM core.users u
        LEFT JOIN core.user_profiles p ON p.user_id = u.id
        LEFT JOIN LATERAL (
          SELECT address_line
          FROM core.user_addresses
          WHERE user_id = u.id
            AND is_active = true
          ORDER BY is_primary DESC, created_at DESC
          LIMIT 1
        ) primary_address ON true
        LEFT JOIN wilayah.provinsi province ON province.id = p.provinsi_id
        LEFT JOIN wilayah.kabupaten regency ON regency.id = p.kabupaten_id
        LEFT JOIN wilayah.kecamatan district ON district.id = p.kecamatan_id
        LEFT JOIN wilayah.desa village ON village.id = p.desa_id
        WHERE u.id = $1::uuid
        LIMIT 1
        `,
        [userId]
    );

    return res.rows[0] || null;
    }

async updateProfile(userId: string, dto: any) {
  const client = await this.pool.connect();
  try {
    await client.query("BEGIN");
    const tanggalLahir = dto.tanggal_lahir === undefined
      ? null
      : formatDateOnly(dto.tanggal_lahir);
    await client.query(
    `
    INSERT INTO core.user_profiles (
      user_id,
      full_name,
      phone,
      address,
      avatar_url,
      provinsi_id,
      kabupaten_id,
      kecamatan_id,
      desa_id,
      tempat_lahir,
      tanggal_lahir,
      nik,
      npwp
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    ON CONFLICT (user_id)
    DO UPDATE SET
      full_name  = COALESCE(EXCLUDED.full_name, core.user_profiles.full_name),
      phone      = COALESCE(EXCLUDED.phone, core.user_profiles.phone),
      address    = COALESCE(EXCLUDED.address, core.user_profiles.address),
      avatar_url = COALESCE(EXCLUDED.avatar_url, core.user_profiles.avatar_url),
      provinsi_id = CASE WHEN $14 THEN EXCLUDED.provinsi_id ELSE core.user_profiles.provinsi_id END,
      kabupaten_id = CASE WHEN $15 THEN EXCLUDED.kabupaten_id ELSE core.user_profiles.kabupaten_id END,
      kecamatan_id = CASE WHEN $16 THEN EXCLUDED.kecamatan_id ELSE core.user_profiles.kecamatan_id END,
      desa_id = CASE WHEN $17 THEN EXCLUDED.desa_id ELSE core.user_profiles.desa_id END,
      tempat_lahir = CASE WHEN $18 THEN EXCLUDED.tempat_lahir ELSE core.user_profiles.tempat_lahir END,
      tanggal_lahir = CASE WHEN $19 THEN EXCLUDED.tanggal_lahir ELSE core.user_profiles.tanggal_lahir END,
      nik = CASE WHEN $20 THEN EXCLUDED.nik ELSE core.user_profiles.nik END,
      npwp = CASE WHEN $21 THEN EXCLUDED.npwp ELSE core.user_profiles.npwp END,
      updated_at = NOW()
    `,
    [
      userId,
      dto.full_name ?? null,
      dto.phone ?? null,
      dto.address ?? null,
      dto.avatar_url ?? null,
      dto.provinsi_id ?? null,
      dto.kabupaten_id ?? null,
      dto.kecamatan_id ?? null,
      dto.desa_id ?? null,
      dto.tempat_lahir || null,
      tanggalLahir,
      dto.nik || null,
      dto.npwp || null,
      dto.provinsi_id !== undefined,
      dto.kabupaten_id !== undefined,
      dto.kecamatan_id !== undefined,
      dto.desa_id !== undefined,
      dto.tempat_lahir !== undefined,
      dto.tanggal_lahir !== undefined,
      dto.nik !== undefined,
      dto.npwp !== undefined,
      ]
    );

    // Keep the account's legacy display name aligned with the canonical profile name.
    const canonicalName = typeof dto.full_name === "string" ? dto.full_name.trim() : "";
    if (canonicalName) {
      await client.query(
        `UPDATE core.users SET nama = $2, updated_at = NOW() WHERE id = $1::uuid`,
        [userId, canonicalName],
      );
    }

    // Create the initial delivery address from the saved profile once.
    // An existing primary address belongs to the user's address book and is
    // deliberately left untouched when profile data changes later.
    await client.query(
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
          SELECT 1
          FROM core.user_addresses existing
          WHERE existing.user_id = u.id
            AND existing.is_active = true
            AND existing.is_primary = true
        )
      `,
      [userId],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return { success: true };
}

  // ================= IDENTITY VERIFICATION =================
  async getLatestVerification(userId: string) {
    const result = await this.pool.query(
      `
      SELECT
        id,
        full_name_ktp,
        nik,
        birth_date,
        address_ktp,
        ktp_photo_url,
        selfie_photo_url,
        status,
        rejection_reason,
        reviewed_at,
        submitted_at
      FROM core.user_verifications
      WHERE user_id = $1::uuid
      ORDER BY submitted_at DESC, created_at DESC
      LIMIT 1
      `,
      [userId],
    );

    return result.rows[0] ?? null;
  }

  async submitVerification(userId: string, dto: {
    ktp_photo_url: string;
    selfie_photo_url: string;
  }) {
    const previous = await this.getLatestVerification(userId);
    if (previous?.status === "PENDING") {
      throw new ConflictException("Pengajuan verifikasi Anda masih ditinjau.");
    }
    if (previous?.status === "APPROVED") {
      throw new ConflictException("Akun Anda sudah terverifikasi.");
    }

    const profile = await this.getProfile(userId);
    if (!profile?.full_name?.trim() || !profile?.nik?.trim() || !profile?.tanggal_lahir || !profile?.address?.trim()) {
      throw new BadRequestException("Lengkapi nama, NIK, tanggal lahir, dan alamat pada Biodata Pribadi sebelum mengajukan verifikasi.");
    }
    if (!/^\d{16}$/.test(profile.nik)) {
      throw new BadRequestException("NIK pada Biodata Pribadi harus terdiri dari 16 angka.");
    }

    const ownedUploadPrefix = `/uploads/verification/${userId}/`;
    for (const photoUrl of [dto.ktp_photo_url, dto.selfie_photo_url]) {
      if (!photoUrl.startsWith(ownedUploadPrefix)) {
        throw new BadRequestException("Unggah ulang foto KTP dan selfie melalui formulir verifikasi.");
      }
    }

    const result = await this.pool.query(
      `
      INSERT INTO core.user_verifications (
        user_id,
        full_name_ktp,
        nik,
        birth_date,
        address_ktp,
        ktp_photo_url,
        selfie_photo_url,
        status,
        rejection_reason,
        reviewed_by,
        reviewed_at,
        submitted_at,
        created_at,
        updated_at
      )
      VALUES ($1::uuid, $2, $3, $4::date, $5, $6, $7, 'PENDING', NULL, NULL, NULL, NOW(), NOW(), NOW())
      ON CONFLICT (user_id) WHERE status = 'PENDING' DO NOTHING
      RETURNING id, status, submitted_at
      `,
      [
        userId,
        profile.full_name.trim(),
        profile.nik,
        formatDateOnly(profile.tanggal_lahir),
        profile.address.trim(),
        dto.ktp_photo_url,
        dto.selfie_photo_url,
      ],
    );

    if (!result.rows[0]) {
      throw new ConflictException("Pengajuan verifikasi Anda masih ditinjau.");
    }
    return result.rows[0];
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

    await this.notifications.notifyUser(userId, "system", {
      title: "Password berhasil diubah",
      message: "Password akun Anda baru saja diubah. Jika bukan Anda yang melakukannya, segera hubungi dukungan.",
      ref_id: userId,
      ref_type: "password_change",
      url: "/profile/preferensi/preferences",
    });

    return { success: true };
  }
}
