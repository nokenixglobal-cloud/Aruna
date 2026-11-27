//==================================================================
// apps\api\src\settings\security\services\audit.service.ts
//==================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import {
  CreateAuditLogDto,
  FilterAuditLogDto,
} from "../dto/audit-log.dto";

@Injectable()
export class AuditService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  async createLog(dto: CreateAuditLogDto) {
    const res = await this.pool.query(
      `
      INSERT INTO audit_logs 
      (user_id, tenant_id, role_name, action_type, description, ip_address, user_agent)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *
      `,
      [
        dto.user_id,
        dto.tenant_id,
        dto.role_name,
        dto.action_type,
        dto.description,
        dto.ip_address,
        dto.user_agent,
      ],
    );

    return res.rows[0];
  }

  async filterLogs(dto: FilterAuditLogDto) {
    const page = dto.page || 1;
    const limit = dto.limit || 20;
    const offset = (page - 1) * limit;

    // ⭐ FIX: pastikan params array bertipe any[] supaya tidak memunculkan error TS2345
    const params: any[] = [];
    const conditions: string[] = [];

    if (dto.start_date) {
      params.push(dto.start_date);
      conditions.push(`created_at >= $${params.length}`);
    }

    if (dto.end_date) {
      params.push(dto.end_date);
      conditions.push(`created_at <= $${params.length}`);
    }

    if (dto.user_id) {
      params.push(dto.user_id);
      conditions.push(`user_id = $${params.length}`);
    }

    if (dto.tenant_id) {
      params.push(dto.tenant_id);
      conditions.push(`tenant_id = $${params.length}`);
    }

    if (dto.role_name) {
      params.push(dto.role_name);
      conditions.push(`role_name ILIKE $${params.length}`);
    }

    if (dto.action_type) {
      params.push(dto.action_type);
      conditions.push(`action_type = $${params.length}`);
    }

    if (dto.keyword) {
      params.push(`%${dto.keyword}%`);
      conditions.push(`description ILIKE $${params.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT * FROM audit_logs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const res = await this.pool.query(query, params);

    return {
      page,
      limit,
      data: res.rows,
    };
  }

  async exportLogs(dto: FilterAuditLogDto) {
    const params: any[] = [];
    const conditions: string[] = [];

    if (dto.start_date) {
      params.push(dto.start_date);
      conditions.push(`created_at >= $${params.length}`);
    }

    if (dto.end_date) {
      params.push(dto.end_date);
      conditions.push(`created_at <= $${params.length}`);
    }

    if (dto.user_id) {
      params.push(dto.user_id);
      conditions.push(`user_id = $${params.length}`);
    }

    if (dto.keyword) {
      params.push(`%${dto.keyword}%`);
      conditions.push(`description ILIKE $${params.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const q = `
      SELECT * FROM audit_logs
      ${whereClause}
      ORDER BY created_at DESC
    `;

    const res = await this.pool.query(q, params);
    return res.rows;
  }
}
