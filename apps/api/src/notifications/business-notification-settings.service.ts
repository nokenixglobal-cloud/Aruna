import { BadRequestException, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

type NotificationScope = "company" | "tenant";

const SOURCES = [
  { key: "transaksi", title: "Transaksi & Pesanan", description: "Pembaruan pesanan, pembayaran, penawaran ongkir, dan pengiriman untuk bisnis ini." },
  { key: "chat", title: "Pesan & Chat", description: "Pesan baru dan percakapan yang melibatkan anggota bisnis ini." },
  { key: "promo", title: "Promo & Informasi", description: "Informasi promosi dan pengumuman yang dikirim kepada anggota bisnis." },
  { key: "system", title: "Sistem & Keamanan", description: "Pemberitahuan sistem dan keamanan yang berkaitan dengan aktivitas bisnis." },
] as const;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class BusinessNotificationSettingsService {
  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  private async resolveScope(user: Record<string, any>, scopeValue: unknown, contextId?: unknown) {
    const scope = typeof scopeValue === "string" ? scopeValue.trim().toLowerCase() : "";
    if (scope !== "company" && scope !== "tenant") {
      throw new BadRequestException("Cakupan pengaturan notifikasi tidak valid.");
    }

    if (scope === "company") {
      const id = String(user.company_id ?? user.company?.id ?? "").trim();
      if (!UUID_PATTERN.test(id)) throw new ForbiddenException("Akun ini tidak memiliki akses Company.");
      return { scope: "company" as const, id };
    }

    const id = typeof contextId === "string" ? contextId.trim() : "";
    const userId = String(user.id ?? user.user_id ?? "").trim();
    if (!UUID_PATTERN.test(id) || !UUID_PATTERN.test(userId)) {
      throw new BadRequestException("Konteks Tenant tidak valid.");
    }

    const access = await this.db.query(
      `SELECT 1 FROM core.users WHERE id = $1::uuid AND tenant_id = $2::uuid LIMIT 1`,
      [userId, id],
    );
    if (!access.rows.length) throw new ForbiddenException("Anda tidak memiliki akses ke Tenant ini.");
    return { scope: "tenant" as const, id };
  }

  async getSettings(user: Record<string, any>, scope: unknown, contextId?: unknown) {
    const resolved = await this.resolveScope(user, scope, contextId);
    const result = await this.db.query(
      `SELECT source_key, is_enabled, updated_at
       FROM settings.business_notification_settings
       WHERE scope_type = $1 AND scope_id = $2::uuid`,
      [resolved.scope, resolved.id],
    );
    const saved = new Map<string, any>(result.rows.map((row) => [String(row.source_key), row] as const));
    return {
      scope: resolved.scope,
      data: SOURCES.map((source) => {
        const row = saved.get(source.key);
        return {
          ...source,
          is_enabled: row ? Boolean(row.is_enabled) : true,
          updated_at: row?.updated_at ?? null,
        };
      }),
    };
  }

  async updateSetting(
    user: Record<string, any>,
    input: { scope?: unknown; context_id?: unknown; source_key?: unknown; is_enabled?: unknown },
  ) {
    const resolved = await this.resolveScope(user, input.scope, input.context_id);
    const sourceKey = typeof input.source_key === "string" ? input.source_key.trim() : "";
    if (!SOURCES.some((source) => source.key === sourceKey)) {
      throw new BadRequestException("Kategori notifikasi tidak dikenal.");
    }
    if (typeof input.is_enabled !== "boolean") {
      throw new BadRequestException("Status notifikasi harus aktif atau nonaktif.");
    }

    const userId = String(user.id ?? user.user_id ?? "").trim();
    if (!UUID_PATTERN.test(userId)) throw new ForbiddenException("Akun tidak valid untuk mengubah pengaturan.");
    await this.db.query(
      `INSERT INTO settings.business_notification_settings
         (scope_type, scope_id, source_key, is_enabled, updated_by, updated_at)
       VALUES ($1, $2::uuid, $3, $4, $5::uuid, NOW())
       ON CONFLICT (scope_type, scope_id, source_key)
       DO UPDATE SET is_enabled = EXCLUDED.is_enabled,
                     updated_by = EXCLUDED.updated_by,
                     updated_at = NOW()`,
      [resolved.scope, resolved.id, sourceKey, input.is_enabled, userId],
    );
    return { success: true, scope: resolved.scope, source_key: sourceKey, is_enabled: input.is_enabled };
  }

  async isEnabled(scope: NotificationScope, scopeId: string, sourceKey: string) {
    try {
      const result = await this.db.query(
        `SELECT is_enabled FROM settings.business_notification_settings
         WHERE scope_type = $1 AND scope_id = $2::uuid AND source_key = $3 LIMIT 1`,
        [scope, scopeId, sourceKey],
      );
      return result.rows[0] ? Boolean(result.rows[0].is_enabled) : true;
    } catch (error) {
      // A missing optional settings table must not break delivery of business notifications.
      console.warn("Pengaturan notifikasi bisnis belum tersedia; memakai status aktif.", error);
      return true;
    }
  }
}
