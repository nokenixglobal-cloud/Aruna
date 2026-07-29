//===============================================================================
// D:\aruna\apps\api\src\settings\notifications\services\notifications.service.ts
//===============================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { UpdateNotificationSettingsDto } from '../dto/notifications.dto';

@Injectable()
export class NotificationsService {

  // 🔥 Pool PostgreSQL (pengganti InjectPool)
  private readonly pool = new Pool();

  // ==========================================================
  // GET SETTINGS
  // ==========================================================
  async getSettings() {
    const res = await this.pool.query(
      `SELECT * FROM notification_settings ORDER BY id DESC LIMIT 1`
    );

    if (res.rows.length === 0) {
      await this.pool.query(`
        INSERT INTO notification_settings 
        (smtp_host, smtp_port, enable_email) 
        VALUES ('', 587, true)
      `);
      return this.getSettings();
    }

    return res.rows[0];
  }

  // ==========================================================
  // UPDATE SETTINGS
  // ==========================================================
  async updateSettings(dto: UpdateNotificationSettingsDto) {
    const current = await this.getSettings();

    const updated = await this.pool.query(
      `
      UPDATE notification_settings SET
        smtp_host = $1,
        smtp_port = $2,
        smtp_username = $3,
        smtp_password = $4,
        smtp_secure = $5,

        sender_name = $6,
        sender_email = $7,

        whatsapp_api_key = $8,
        telegram_bot_token = $9,
        fcm_server_key = $10,
        webhook_url = $11,

        enable_email = $12,
        enable_whatsapp = $13,
        enable_telegram = $14,
        enable_fcm = $15,
        enable_webhook = $16,

        updated_by = $17,
        updated_at = now()

      WHERE id = $18
      RETURNING *
      `,
      [
        dto.smtp_host ?? current.smtp_host,
        dto.smtp_port ?? current.smtp_port,
        dto.smtp_username ?? current.smtp_username,
        dto.smtp_password ?? current.smtp_password,
        dto.smtp_secure ?? current.smtp_secure,

        dto.sender_name ?? current.sender_name,
        dto.sender_email ?? current.sender_email,

        dto.whatsapp_api_key ?? current.whatsapp_api_key,
        dto.telegram_bot_token ?? current.telegram_bot_token,
        dto.fcm_server_key ?? current.fcm_server_key,
        dto.webhook_url ?? current.webhook_url,

        dto.enable_email ?? current.enable_email,
        dto.enable_whatsapp ?? current.enable_whatsapp,
        dto.enable_telegram ?? current.enable_telegram,
        dto.enable_fcm ?? current.enable_fcm,
        dto.enable_webhook ?? current.enable_webhook,

        dto.updated_by ?? current.updated_by,
        current.id,
      ],
    );

    return updated.rows[0];
  }
}
