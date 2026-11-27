//====================================================================
// apps\api\src\system\system-settings\templates\templates.service.ts
//====================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";
import { Pool } from "pg";

import {
  CreateTemplateDto,
  UpdateTemplateDto,
  DeleteTemplateDto,
} from './dto/templates.dto';

@Injectable()
export class TemplatesService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  async create(dto: CreateTemplateDto) {
    const exists = await this.pool.query(
      `SELECT id FROM document_templates WHERE template_key = $1`,
      [dto.template_key],
    );

    if (exists.rows.length > 0) {
      throw new Error('TEMPLATE_KEY_ALREADY_EXISTS');
    }

    const res = await this.pool.query(
      `
      INSERT INTO document_templates
      (template_key, template_name, template_category, content_html, content_json, updated_by)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *
      `,
      [
        dto.template_key,
        dto.template_name,
        dto.template_category,
        dto.content_html ?? '',
        dto.content_json ?? null,
        dto.updated_by ?? null,
      ],
    );

    return res.rows[0];
  }

  async getAll(category?: string) {
    if (category) {
      const res = await this.pool.query(
        `
        SELECT * FROM document_templates 
        WHERE template_category = $1
        ORDER BY template_name ASC
        `,
        [category],
      );
      return res.rows;
    }

    const res = await this.pool.query(
      `SELECT * FROM document_templates ORDER BY template_category, template_name`
    );

    return res.rows;
  }

  async getById(id: number) {
    const res = await this.pool.query(
      `SELECT * FROM document_templates WHERE id = $1`,
      [id],
    );

    return res.rows[0] ?? null;
  }

  async update(dto: UpdateTemplateDto) {
    const current = await this.getById(dto.id);
    if (!current) throw new Error('TEMPLATE_NOT_FOUND');

    const res = await this.pool.query(
      `
      UPDATE document_templates SET
        template_name = $1,
        template_category = $2,
        content_html = $3,
        content_json = $4,
        updated_by = $5,
        updated_at = now()
      WHERE id = $6
      RETURNING *
      `,
      [
        dto.template_name ?? current.template_name,
        dto.template_category ?? current.template_category,
        dto.content_html ?? current.content_html,
        dto.content_json ?? current.content_json,
        dto.updated_by ?? current.updated_by,
        dto.id,
      ],
    );

    return res.rows[0];
  }

  async delete(dto: DeleteTemplateDto) {
    await this.pool.query(
      `DELETE FROM document_templates WHERE id = $1`,
      [dto.id],
    );
    return { deleted: true };
  }
}
