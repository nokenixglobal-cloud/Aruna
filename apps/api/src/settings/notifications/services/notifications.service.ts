import { Inject, Injectable } from "@nestjs/common";
import type { Pool } from "pg";
import type { UpdateNotificationSettingsDto } from "../dto/notifications.dto";

const fields = [
  "smtp_host", "smtp_port", "smtp_username", "smtp_password", "smtp_secure",
  "sender_name", "sender_email", "whatsapp_api_key", "telegram_bot_token",
  "fcm_server_key", "webhook_url", "enable_email", "enable_whatsapp",
  "enable_telegram", "enable_fcm", "enable_webhook",
] as const;

const publicFields = `
  smtp_host, smtp_port, smtp_username, smtp_secure, sender_name, sender_email,
  enable_email, enable_whatsapp, enable_telegram, enable_fcm, enable_webhook,
  COALESCE(smtp_password <> '', false) AS has_smtp_password,
  COALESCE(whatsapp_api_key <> '', false) AS has_whatsapp_api_key,
  COALESCE(telegram_bot_token <> '', false) AS has_telegram_bot_token,
  COALESCE(fcm_server_key <> '', false) AS has_fcm_server_key,
  COALESCE(webhook_url <> '', false) AS has_webhook_url
`;

const emptySettings = {
  smtp_host: "", smtp_port: 587, smtp_username: "", smtp_secure: false,
  sender_name: "", sender_email: "", enable_email: false, enable_whatsapp: false,
  enable_telegram: false, enable_fcm: false, enable_webhook: false,
  has_smtp_password: false, has_whatsapp_api_key: false,
  has_telegram_bot_token: false, has_fcm_server_key: false, has_webhook_url: false,
};

@Injectable()
export class NotificationsService {
  constructor(@Inject("PG_POOL") private readonly pool: Pool) {}

  async getSettings() {
    const result = await this.pool.query(
      `SELECT ${publicFields} FROM settings.notification_settings ORDER BY id DESC LIMIT 1`,
    );
    return result.rows[0] ?? emptySettings;
  }

  async updateSettings(dto: UpdateNotificationSettingsDto, adminId: string) {
    const changes = fields.filter((field) => dto[field] != null);
    if (!changes.length) return this.getSettings();

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("LOCK TABLE settings.notification_settings IN SHARE ROW EXCLUSIVE MODE");
      await client.query(`
        INSERT INTO settings.notification_settings (smtp_host, smtp_port, enable_email)
        SELECT '', 587, false
        WHERE NOT EXISTS (SELECT 1 FROM settings.notification_settings)
      `);
      const assignments = changes.map((field, index) => `${field} = $${index + 1}`);
      const result = await client.query(
        `UPDATE settings.notification_settings
           SET ${assignments.join(", ")}, updated_by = $${changes.length + 1}, updated_at = now()
         WHERE id = (SELECT id FROM settings.notification_settings ORDER BY id DESC LIMIT 1)
         RETURNING ${publicFields}`,
        [...changes.map((field) => dto[field]), adminId],
      );
      await client.query("COMMIT");
      return result.rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
