import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { Pool, PoolClient } from "pg";

type RetentionKey = "audit_log" | "login_activity" | "admin_sessions" | "notification_reads";
type AdminContext = Record<string, unknown>;

const POLICIES: Array<{ key: RetentionKey; title: string; description: string }> = [
  { key: "audit_log", title: "Audit Log Admin", description: "Riwayat perubahan dan aksi administrator yang tercatat." },
  { key: "login_activity", title: "Riwayat Login", description: "Catatan login berhasil maupun gagal pada akun Admin System." },
  { key: "admin_sessions", title: "Sesi Admin", description: "Sesi yang sudah kedaluwarsa atau dicabut. Sesi aktif selalu dipertahankan." },
  { key: "notification_reads", title: "Status Baca Notifikasi", description: "Penanda notifikasi yang sudah dibaca oleh administrator." },
];

const CLEANUP_LOCK = [718205, 12026] as const;
const CLEANUP_BATCH_SIZE = 5000;
const MAX_BATCHES_PER_POLICY = 20;

@Injectable()
export class AdminDataRetentionService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AdminDataRetentionService.name);
  private startupTimer: NodeJS.Timeout | null = null;
  private dailyTimer: NodeJS.Timeout | null = null;

  constructor(@Inject("PG_POOL") private readonly db: Pool) {}

  onModuleInit() {
    // Initial delay lets the API finish booting; a PostgreSQL advisory lock
    // ensures only one API instance performs the daily cleanup.
    this.startupTimer = setTimeout(() => void this.cleanupExpiredData(), 30_000);
    this.startupTimer.unref?.();
    this.dailyTimer = setInterval(() => void this.cleanupExpiredData(), 24 * 60 * 60 * 1000);
    this.dailyTimer.unref?.();
  }

  onModuleDestroy() {
    if (this.startupTimer) clearTimeout(this.startupTimer);
    if (this.dailyTimer) clearInterval(this.dailyTimer);
  }

  async list(admin: AdminContext) {
    const result = await this.db.query(
      `SELECT setting_key, retention_days, updated_at
       FROM system.admin_data_retention_settings
       ORDER BY CASE setting_key
         WHEN 'audit_log' THEN 1 WHEN 'login_activity' THEN 2
         WHEN 'admin_sessions' THEN 3 ELSE 4 END`,
    );
    const configured = new Map<string, { retention_days: number; updated_at: string | null }>(
      result.rows.map((row) => [String(row.setting_key), {
        retention_days: Number(row.retention_days),
        updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null,
      }]),
    );
    return {
      can_manage: admin.isSuperAdmin === true,
      minimum_days: 30,
      maximum_days: 3650,
      cleanup_schedule: "Harian",
      data: POLICIES.map((policy) => ({
        ...policy,
        retention_days: configured.get(policy.key)?.retention_days ?? this.defaultDays(policy.key),
        updated_at: configured.get(policy.key)?.updated_at ?? null,
      })),
    };
  }

  async update(admin: AdminContext, body: { setting_key?: unknown; retention_days?: unknown }) {
    if (admin.isSuperAdmin !== true) {
      throw new ForbiddenException("Hanya Super Admin yang dapat mengubah kebijakan retensi data sistem.");
    }
    const key = String(body?.setting_key ?? "") as RetentionKey;
    if (!POLICIES.some((policy) => policy.key === key)) {
      throw new BadRequestException("Jenis data retensi tidak dikenal.");
    }
    const days = Number(body?.retention_days);
    if (!Number.isInteger(days) || days < 30 || days > 3650) {
      throw new BadRequestException("Masa simpan harus berupa bilangan bulat antara 30 dan 3.650 hari.");
    }
    const adminId = String(admin.id ?? admin.user_id ?? admin.sub ?? "").trim();
    const result = await this.db.query(
      `INSERT INTO system.admin_data_retention_settings (setting_key, retention_days, updated_by, updated_at)
       VALUES ($1, $2, NULLIF($3, '')::uuid, NOW())
       ON CONFLICT (setting_key) DO UPDATE SET
         retention_days = EXCLUDED.retention_days,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING setting_key, retention_days, updated_at`,
      [key, days, adminId],
    );
    return { success: true, data: result.rows[0] };
  }

  private defaultDays(key: RetentionKey) {
    return ({ audit_log: 365, login_activity: 180, admin_sessions: 90, notification_reads: 180 })[key];
  }

  private async cleanupExpiredData() {
    let client: PoolClient | null = null;
    let locked = false;
    try {
      client = await this.db.connect();
      const lock = await client.query(
        "SELECT pg_try_advisory_lock($1::integer, $2::integer) AS locked",
        [...CLEANUP_LOCK],
      );
      locked = Boolean(lock.rows[0]?.locked);
      if (!locked) return;

      const settings = await client.query(
        "SELECT setting_key, retention_days FROM system.admin_data_retention_settings",
      );
      const days = new Map<string, number>(settings.rows.map((row) => [String(row.setting_key), Number(row.retention_days)]));
      const removed = {
        audit_log: await this.deleteInBatches(client, "system.admin_audit_logs", "occurred_at", days.get("audit_log") ?? 365),
        login_activity: await this.deleteInBatches(client, "system.admin_login_activity", "attempted_at", days.get("login_activity") ?? 180),
        admin_sessions: await this.deleteSessionsInBatches(client, days.get("admin_sessions") ?? 90),
        notification_reads: await this.deleteInBatches(client, "system.admin_notification_reads", "read_at", days.get("notification_reads") ?? 180),
      };
      const total = Object.values(removed).reduce((sum, count) => sum + count, 0);
      if (total > 0) this.logger.log(`Retensi Admin: ${total} data kedaluwarsa dibersihkan (${JSON.stringify(removed)}).`);
    } catch (error) {
      // A missing migration should not prevent the application from starting.
      this.logger.warn(`Pembersihan retensi Admin dilewati: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (client && locked) {
        await client.query("SELECT pg_advisory_unlock($1::integer, $2::integer)", [...CLEANUP_LOCK]).catch(() => undefined);
      }
      client?.release();
    }
  }

  private async deleteInBatches(client: PoolClient, table: string, timestampColumn: string, days: number) {
    let total = 0;
    for (let batch = 0; batch < MAX_BATCHES_PER_POLICY; batch += 1) {
      const result = await client.query(
        `WITH expired AS (
           SELECT ctid FROM ${table}
           WHERE ${timestampColumn} < NOW() - ($1::integer * INTERVAL '1 day')
           ORDER BY ${timestampColumn} ASC
           LIMIT $2
         )
         DELETE FROM ${table} target USING expired
         WHERE target.ctid = expired.ctid`,
        [days, CLEANUP_BATCH_SIZE],
      );
      const count = result.rowCount ?? 0;
      total += count;
      if (count < CLEANUP_BATCH_SIZE) break;
    }
    return total;
  }

  private async deleteSessionsInBatches(client: PoolClient, days: number) {
    let total = 0;
    for (let batch = 0; batch < MAX_BATCHES_PER_POLICY; batch += 1) {
      const result = await client.query(
        `WITH expired AS (
           SELECT ctid FROM system.admin_sessions
           WHERE (revoked_at IS NOT NULL OR expires_at <= NOW())
             AND COALESCE(revoked_at, expires_at) < NOW() - ($1::integer * INTERVAL '1 day')
           ORDER BY COALESCE(revoked_at, expires_at) ASC
           LIMIT $2
         )
         DELETE FROM system.admin_sessions target USING expired
         WHERE target.ctid = expired.ctid`,
        [days, CLEANUP_BATCH_SIZE],
      );
      const count = result.rowCount ?? 0;
      total += count;
      if (count < CLEANUP_BATCH_SIZE) break;
    }
    return total;
  }
}
