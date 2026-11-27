//==================================================================
// apps\api\src\settings\security\services\legal.service.ts
//==================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import {
  UpdateLegalPolicyDto,
  GetLegalPolicyDto,
} from "../dto/legal-policy.dto";

@Injectable()
export class LegalService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}
  
  async getLatestPolicy() {
    const res = await this.pool.query(
      `SELECT * FROM legal_policies ORDER BY id DESC LIMIT 1`
    );

    if (res.rows.length === 0) {
      await this.pool.query(
        `INSERT INTO legal_policies (version, is_published) VALUES ('1.0', false)`
      );
      return this.getLatestPolicy();
    }

    return res.rows[0];
  }

  async getPolicyByVersion(dto: GetLegalPolicyDto) {
    if (!dto.version) return this.getLatestPolicy();

    const res = await this.pool.query(
      `SELECT * FROM legal_policies WHERE version = $1 LIMIT 1`,
      [dto.version],
    );

    if (res.rows.length === 0) return null;
    return res.rows[0];
  }

  async updatePolicy(dto: UpdateLegalPolicyDto) {
    const existing = await this.getLatestPolicy();

    const res = await this.pool.query(
      `
      UPDATE legal_policies SET
        version = $1,
        is_published = $2,

        tos = $3,
        privacy_policy = $4,
        data_policy = $5,
        cookie_policy = $6,

        updated_by = $7,
        updated_at = now()
      WHERE id = $8
      RETURNING *
      `,
      [
        dto.version ?? existing.version,
        dto.is_published ?? existing.is_published,

        dto.tos ?? existing.tos,
        dto.privacy_policy ?? existing.privacy_policy,
        dto.data_policy ?? existing.data_policy,
        dto.cookie_policy ?? existing.cookie_policy,

        dto.updated_by ?? existing.updated_by,
        existing.id,
      ],
    );

    return res.rows[0];
  }

  async createNewVersion(dto: UpdateLegalPolicyDto) {
    const res = await this.pool.query(
      `
      INSERT INTO legal_policies 
      (version, is_published, tos, privacy_policy, data_policy, cookie_policy, updated_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *
      `,
      [
        dto.version,
        dto.is_published ?? false,
        dto.tos ?? '',
        dto.privacy_policy ?? '',
        dto.data_policy ?? '',
        dto.cookie_policy ?? '',
        dto.updated_by,
      ],
    );

    return res.rows[0];
  }
}
