//=====================================================================
// apps\api\src\settings\security\services\security.service.ts
//=====================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import {
  UpdateSecuritySettingsDto,
} from "../dto/security-settings.dto";

@Injectable()
export class SecurityService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}
  
  async getSettings() {
    const res = await this.pool.query(
      `SELECT * FROM security_settings ORDER BY id DESC LIMIT 1`
    );

    if (res.rows.length === 0) {
      await this.pool.query(`INSERT INTO security_settings DEFAULT VALUES`);
      return this.getSettings();
    }

    return res.rows[0];
  }

  async updateSettings(dto: UpdateSecuritySettingsDto) {
    const existing = await this.getSettings();

    const updated = await this.pool.query(
      `
      UPDATE security_settings SET
        min_password_length = $1,
        require_number = $2,
        require_symbol = $3,
        require_uppercase = $4,
        password_expiry_days = $5,
        two_fa_mode = $6,
        login_attempt_limit = $7,
        lockout_minutes = $8,
        enable_captcha = $9,
        updated_by = $10,
        updated_at = now()
      WHERE id = $11
      RETURNING *
      `,
      [
        dto.min_password_length ?? existing.min_password_length,
        dto.require_number ?? existing.require_number,
        dto.require_symbol ?? existing.require_symbol,
        dto.require_uppercase ?? existing.require_uppercase,
        dto.password_expiry_days ?? existing.password_expiry_days,
        dto.two_fa_mode ?? existing.two_fa_mode,
        dto.login_attempt_limit ?? existing.login_attempt_limit,
        dto.lockout_minutes ?? existing.lockout_minutes,
        dto.enable_captcha ?? existing.enable_captcha,
        dto.updated_by ?? existing.updated_by,
        existing.id,
      ],
    );

    return updated.rows[0];
  }
}
