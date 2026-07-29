//======================================================================
// D:\aruna\apps\api\src\settings\notifications\services\logs.service.ts
//======================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class NotificationLogsService {

  // 🔥 Pool PostgreSQL (pengganti InjectPool)
  private readonly pool = new Pool();

  // ======================================================
  // LIST LOGS
  // ======================================================
  async list(limit = 100) {
    const res = await this.pool.query(
      `
      SELECT * FROM notification_logs
      ORDER BY sent_at DESC
      LIMIT $1
      `,
      [limit],
    );
    return res.rows;
  }

  // ======================================================
  // CREATE LOG
  // ======================================================
  async createLog(data: any) {
    const res = await this.pool.query(
      `
      INSERT INTO notification_logs
      (user_id, tenant_id, channel, template_key, target, status, response_message)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *
      `,
      [
        data.user_id,
        data.tenant_id,
        data.channel,
        data.template_key,
        data.target,
        data.status,
        data.response_message ?? '',
      ],
    );

    return res.rows[0];
  }
}
