//=====================================================================
// apps\api\src\settings\security\services\sessions.service.ts
//=====================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import {
  CreateSessionDto,
  EndSessionDto,
  FilterSessionDto,
} from "../dto/sessions.dto";

@Injectable()
export class SessionsService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}
  
  async create(dto: CreateSessionDto) {
    const res = await this.pool.query(
      `
      INSERT INTO user_sessions 
      (user_id, device_info, ip_address, location)
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [
        dto.user_id,
        dto.device_info ?? '',
        dto.ip_address ?? '',
        dto.location ?? '',
      ],
    );

    return res.rows[0];
  }

  async updateActivity(session_id: number) {
    await this.pool.query(
      `UPDATE user_sessions SET last_active_at = now() WHERE id = $1`,
      [session_id],
    );

    return { updated: true };
  }

  async list(dto: FilterSessionDto) {
    let query = `SELECT * FROM user_sessions`;
    const params: any[] = [];

    if (dto.user_id) {
      params.push(dto.user_id);
      query += ` WHERE user_id = $1`;
    }

    query += ` ORDER BY last_active_at DESC`;

    const res = await this.pool.query(query, params);
    return res.rows;
  }

  async endSession(dto: EndSessionDto) {
    await this.pool.query(`DELETE FROM user_sessions WHERE id = $1`, [
      dto.session_id,
    ]);
    return { ended: true };
  }

  async clearOld(days = 30) {
    await this.pool.query(
      `
      DELETE FROM user_sessions 
      WHERE last_active_at < now() - interval '${days} days'
      `
    );

    return { cleared: true };
  }
}
