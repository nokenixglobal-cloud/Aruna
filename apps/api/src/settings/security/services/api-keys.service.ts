//=====================================================================
// D:\aruna\apps\api\src\settings\security\services\api-keys.service.ts
//=====================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { randomBytes, createHash } from 'crypto';
import {
  CreateApiKeyDto,
  RevokeApiKeyDto,
  ValidateApiKeyDto,
} from '../dto/api-keys.dto';

@Injectable()
export class ApiKeysService {

  // 🔥 Pool PostgreSQL (pengganti InjectPool)
  private readonly pool = new Pool();

  // Generate API KEY (string mentah)
  private generateApiKey() {
    return randomBytes(32).toString('hex'); // 64 chars
  }

  // Hash agar tidak tersimpan plain text
  private hashApiKey(key: string) {
    return createHash('sha256').update(key).digest('hex');
  }

  // ======================================================
  // CREATE NEW API KEY
  // ======================================================
  async create(dto: CreateApiKeyDto) {
    const plainKey = this.generateApiKey();
    const hashedKey = this.hashApiKey(plainKey);

    const res = await this.pool.query(
      `
      INSERT INTO api_keys
      (user_id, tenant_id, name, api_key, scopes, scope_tenant, expired_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING id, name, scopes, scope_tenant, expired_at, created_at
      `,
      [
        dto.user_id,
        dto.tenant_id ?? null,
        dto.name,
        hashedKey,
        dto.scopes,
        dto.scope_tenant ?? 'global',
        dto.expired_at ?? null,
      ],
    );

    return {
      ...res.rows[0],
      api_key: plainKey, // hanya diberikan sekali!
    };
  }

  // ======================================================
  // REVOKE API KEY
  // ======================================================
  async revoke(dto: RevokeApiKeyDto) {
    await this.pool.query(
      `DELETE FROM api_keys WHERE id = $1`,
      [dto.id],
    );

    return { revoked: true };
  }

  // ======================================================
  // LIST ALL KEYS
  // ======================================================
  async list() {
    const res = await this.pool.query(
      `
      SELECT id, user_id, tenant_id, name, scopes, scope_tenant, expired_at,
             last_used_at, created_at
      FROM api_keys
      ORDER BY created_at DESC
      `,
    );

    return res.rows;
  }

  // ======================================================
  // VALIDATE API KEY 
  // ======================================================
  async validate(dto: ValidateApiKeyDto) {
    const hashed = this.hashApiKey(dto.api_key);

    const res = await this.pool.query(
      `
      SELECT * FROM api_keys
      WHERE api_key = $1
      AND (expired_at IS NULL OR expired_at > now())
      LIMIT 1
      `,
      [hashed],
    );

    if (res.rows.length === 0) {
      return { valid: false };
    }

    // Update last_used_at
    await this.pool.query(
      `UPDATE api_keys SET last_used_at = now() WHERE id = $1`,
      [res.rows[0].id],
    );

    return {
      valid: true,
      ...res.rows[0],
    };
  }
}
