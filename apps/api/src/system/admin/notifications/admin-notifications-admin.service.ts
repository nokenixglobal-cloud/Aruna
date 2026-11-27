import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ForbiddenException } from "@nestjs/common";
import { Pool } from "pg";

const ALLOWED_CATEGORIES = new Set([
  "approval",
  "unit_usaha",
  "tenant_seller",
  "tenant_company",
  "company_addon",
  "billing_due",
  "payment_received",
]);

export const ADMIN_NOTIFICATION_SOURCES = [
  { key: "approval", title: "Approval", description: "Pengajuan onboarding dan persetujuan yang menunggu tindakan administrator." },
  { key: "payment_received", title: "Penerimaan", description: "Pembayaran pelanggan yang berhasil diterima dan dicatat." },
  { key: "unit_usaha", title: "Unit Usaha", description: "Tagihan jatuh tempo dan perubahan status langganan unit usaha." },
  { key: "tenant_seller", title: "Tenant Seller", description: "Tagihan jatuh tempo dan perubahan status langganan tenant toko." },
  { key: "tenant_company", title: "Company", description: "Tagihan jatuh tempo dan perubahan status langganan company." },
  { key: "company_addon", title: "Add-on Company", description: "Tagihan jatuh tempo dan perubahan status langganan add-on company." },
] as const;

const ADMIN_NOTIFICATION_SOUND_TYPES = new Set([
  "soft_chime",
  "double_chime",
  "warm_bell",
  "gentle_ping",
]);

@Injectable()
export class AdminNotificationsAdminService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private adminId(user: Record<string, unknown>) {
    const rawId = user.id ?? user.user_id ?? user.admin_id ?? user.sub;
    const id = typeof rawId === "string" ? rawId.trim() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      throw new BadRequestException("ID administrator tidak valid.");
    }
    return id;
  }

  async readState(user: Record<string, unknown>) {
    const adminId = this.adminId(user);
    const result = await this.db.query(
      `SELECT notification_key
       FROM system.admin_notification_reads
       WHERE admin_user_id = $1::uuid
         AND read_at >= NOW() - INTERVAL '180 days'`,
      [adminId],
    );
    return { data: result.rows.map((row) => String(row.notification_key)) };
  }

  async notificationSources(user: Record<string, unknown>) {
    const result = await this.db.query<{
      source_key: string;
      is_enabled: boolean;
      updated_at: Date | string | null;
    }>(
      `SELECT source_key, is_enabled, updated_at
       FROM system.admin_notification_sources`,
    );
    const saved = new Map<string, (typeof result.rows)[number]>();
    for (const row of result.rows) {
      saved.set(String(row.source_key), row);
    }
    return {
      can_manage: user.isSuperAdmin === true,
      notification_sound: await this.notificationSoundPreference(user),
      data: ADMIN_NOTIFICATION_SOURCES.map((source) => {
        const row = saved.get(source.key);
        return {
          ...source,
          is_enabled: row ? Boolean(row.is_enabled) : true,
          updated_at: row?.updated_at ?? null,
        };
      }),
    };
  }

  private async notificationSoundPreference(user: Record<string, unknown>) {
    const adminId = this.adminId(user);
    const result = await this.db.query<{
      sound_enabled: boolean;
      sound_type: string;
    }>(
      `SELECT sound_enabled, sound_type
       FROM system.admin_notification_preferences
       WHERE admin_user_id = $1::uuid
       LIMIT 1`,
      [adminId],
    );
    const row = result.rows[0];
    return {
      enabled: row ? Boolean(row.sound_enabled) : false,
      type: row && ADMIN_NOTIFICATION_SOUND_TYPES.has(row.sound_type)
        ? row.sound_type
        : "soft_chime",
    };
  }

  async updatePreferences(
    user: Record<string, unknown>,
    input: { sound_enabled?: unknown; sound_type?: unknown },
  ) {
    const adminId = this.adminId(user);
    if (typeof input.sound_enabled !== "boolean") {
      throw new BadRequestException("Status suara notifikasi harus aktif atau nonaktif.");
    }
    const soundType = typeof input.sound_type === "string" ? input.sound_type.trim() : "";
    if (!ADMIN_NOTIFICATION_SOUND_TYPES.has(soundType)) {
      throw new BadRequestException("Jenis suara notifikasi tidak dikenal.");
    }
    const result = await this.db.query(
      `INSERT INTO system.admin_notification_preferences
         (admin_user_id, sound_enabled, sound_type, updated_at)
       VALUES ($1::uuid, $2, $3, NOW())
       ON CONFLICT (admin_user_id)
       DO UPDATE SET sound_enabled = EXCLUDED.sound_enabled,
                     sound_type = EXCLUDED.sound_type,
                     updated_at = NOW()
       RETURNING sound_enabled, sound_type, updated_at`,
      [adminId, input.sound_enabled, soundType],
    );
    return { data: result.rows[0] };
  }

  async updateNotificationSource(
    user: Record<string, unknown>,
    input: { source_key?: unknown; is_enabled?: unknown },
  ) {
    if (user.isSuperAdmin !== true) {
      throw new ForbiddenException("Hanya Super Admin yang dapat mengubah pengaturan notifikasi sistem.");
    }
    const sourceKey = typeof input.source_key === "string" ? input.source_key.trim() : "";
    if (!ADMIN_NOTIFICATION_SOURCES.some((source) => source.key === sourceKey)) {
      throw new BadRequestException("Sumber notifikasi tidak dikenal.");
    }
    if (typeof input.is_enabled !== "boolean") {
      throw new BadRequestException("Status notifikasi harus bernilai aktif atau nonaktif.");
    }
    const adminId = this.adminId(user);
    const result = await this.db.query(
      `INSERT INTO system.admin_notification_sources (source_key, is_enabled, updated_by, updated_at)
       VALUES ($1, $2, $3::uuid, NOW())
       ON CONFLICT (source_key)
       DO UPDATE SET is_enabled = EXCLUDED.is_enabled, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING source_key, is_enabled, updated_at`,
      [sourceKey, input.is_enabled, adminId],
    );
    return { data: result.rows[0] };
  }

  async markRead(
    user: Record<string, unknown>,
    input: { notification_id?: unknown; category?: unknown },
  ) {
    const adminId = this.adminId(user);
    const key = typeof input.notification_id === "string" ? input.notification_id.trim() : "";
    const category = typeof input.category === "string" ? input.category.trim() : "";
    if (!key || key.length > 250) throw new BadRequestException("ID notifikasi tidak valid.");
    if (!ALLOWED_CATEGORIES.has(category)) throw new BadRequestException("Kategori notifikasi tidak valid.");

    await this.db.query(
      `INSERT INTO system.admin_notification_reads
         (admin_user_id, notification_key, category, read_at)
       VALUES ($1::uuid, $2, $3, NOW())
       ON CONFLICT (admin_user_id, notification_key)
       DO UPDATE SET category = EXCLUDED.category, read_at = EXCLUDED.read_at`,
      [adminId, key, category],
    );
    return { success: true, notification_id: key };
  }
}
