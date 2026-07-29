//===========================================================================
// D:\aruna\apps\api\src\settings\notifications\services\templates.service.ts
//===========================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import {
  CreateNotificationTemplateDto,
  UpdateNotificationTemplateDto,
  DeleteNotificationTemplateDto,
} from '../dto/notifications.dto';

@Injectable()
export class NotificationTemplatesService {

  // 🔥 Pool PostgreSQL (pengganti InjectPool)
  private readonly pool = new Pool();

  // ==========================================================
  // CREATE TEMPLATE
  // ==========================================================
  async create(dto: CreateNotificationTemplateDto) {
    const exists = await this.pool.query(
      `SELECT id FROM notification_templates WHERE template_key = $1`,
      [dto.template_key],
    );

    if (exists.rows.length > 0) {
      throw new Error('TEMPLATE_KEY_EXISTS');
    }

    const res = await this.pool.query(
      `
      INSERT INTO notification_templates
      (template_key, template_name, subject, content_html, content_text, variables, updated_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *
      `,
      [
        dto.template_key,
        dto.template_name,
        dto.subject ?? '',
        dto.content_html,
        dto.content_text ?? '',
        dto.variables ?? [],
        dto.updated_by ?? null,
      ],
    );

    return res.rows[0];
  }

  // ==========================================================
  // LIST ALL TEMPLATES
  // ==========================================================
  async list() {
    const res = await this.pool.query(
      `SELECT * FROM notification_templates ORDER BY template_name`
    );
    return res.rows;
  }

  // ==========================================================
  // UPDATE TEMPLATE
  // ==========================================================
  async update(dto: UpdateNotificationTemplateDto) {
    const current = await this.pool.query(
      `SELECT * FROM notification_templates WHERE id = $1`,
      [dto.id],
    );

    if (current.rows.length === 0) throw new Error('NOT_FOUND');

    const obj = current.rows[0];

    const res = await this.pool.query(
      `
      UPDATE notification_templates SET
        template_name = $1,
        subject = $2,
        content_html = $3,
        content_text = $4,
        variables = $5,
        updated_by = $6,
        updated_at = now()
      WHERE id = $7
      RETURNING *
      `,
      [
        dto.template_name ?? obj.template_name,
        dto.subject ?? obj.subject,
        dto.content_html ?? obj.content_html,
        dto.content_text ?? obj.content_text,
        dto.variables ?? obj.variables,
        dto.updated_by ?? obj.updated_by,
        dto.id,
      ],
    );

    return res.rows[0];
  }

  // ==========================================================
  // DELETE TEMPLATE
  // ==========================================================
  async delete(dto: DeleteNotificationTemplateDto) {
    await this.pool.query(
      `DELETE FROM notification_templates WHERE id = $1`,
      [dto.id],
    );
    return { deleted: true };
  }
}
