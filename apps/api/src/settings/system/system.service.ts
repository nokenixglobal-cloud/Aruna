//===============================================
// apps\api\src\settings\system\system.service.ts
//===============================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import { UpdateSystemSettingsDto } from "./dto/system-settings.dto";
import { UpdateFormatSettingsDto } from "../format-setting/dto/format-settings.dto";

@Injectable()
export class SystemService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  //===========================================================================
  // 1. GET SYSTEM SETTINGS
  //===========================================================================

  async getSettings() {
    const res = await this.pool.query(
      `SELECT * FROM system_settings ORDER BY id DESC LIMIT 1`
    );

    if (res.rows.length === 0) {
      await this.pool.query(
        `
        INSERT INTO system_settings
          (timezone, language, date_format, theme, maintenance)
        VALUES
          ('WIB', 'id', 'DD-MM-YYYY', 'auto', false)
        `
      );

      return this.getSettings();
    }

    return res.rows[0];
  }

  //===========================================================================
  // 2. UPDATE SYSTEM SETTINGS
  //===========================================================================

  async updateSettings(
    dto: UpdateSystemSettingsDto,
  ) {
    const current =
      await this.getSettings();

    const updated =
      await this.pool.query(
        `
        UPDATE system_settings SET
          timezone = $1,
          language = $2,
          date_format = $3,
          theme = $4,
          maintenance = $5,
          updated_by = $6,
          updated_at = now()
        WHERE id = $7
        RETURNING *
        `,
        [
          dto.timezone ??
            current.timezone,

          dto.language ??
            current.language,

          dto.date_format ??
            current.date_format,

          dto.theme ??
            current.theme,

          dto.maintenance ??
            current.maintenance,

          dto.updated_by ??
            current.updated_by,

          current.id,
        ],
      );

    return updated.rows[0];
  }

  //===========================================================================
  // 3. GET FORMAT SETTINGS
  //===========================================================================

  async getFormatSettings() {
    const res =
      await this.pool.query(
        `
        SELECT *
        FROM settings.format_settings
        ORDER BY id DESC
        LIMIT 1
        `,
      );

    if (res.rows.length === 0) {
      const created =
        await this.pool.query(
          `
          INSERT INTO format_settings
          (
            thousand_separator,
            decimal_separator,
            decimal_digits,
            currency_symbol,
            currency_position,
            currency_space,
            percent_decimal
          )
          VALUES
          (
            '.',
            ',',
            2,
            'Rp',
            'before',
            true,
            2
          )
          RETURNING *
          `,
        );

      return created.rows[0];
    }

    return res.rows[0];
  }

  //===========================================================================
  // 4. UPDATE FORMAT SETTINGS
  //===========================================================================

  async updateFormatSettings(
    dto: UpdateFormatSettingsDto,
    userId?: string,
  ) {
    const current =
      await this.getFormatSettings();

    const updated =
      await this.pool.query(
        `
        UPDATE format_settings SET
          thousand_separator = $1,
          decimal_separator = $2,
          decimal_digits = $3,

          currency_symbol = $4,
          currency_position = $5,
          currency_space = $6,

          percent_decimal = $7,

          updated_by = $8,
          updated_at = now()

        WHERE id = $9
        RETURNING *
        `,
        [
          dto.thousand_separator ??
            current.thousand_separator,

          dto.decimal_separator ??
            current.decimal_separator,

          dto.decimal_digits ??
            current.decimal_digits,

          dto.currency_symbol ??
            current.currency_symbol,

          dto.currency_position ??
            current.currency_position,

          dto.currency_space ??
            current.currency_space,

          dto.percent_decimal ??
            current.percent_decimal,

          userId ??
            current.updated_by,

          current.id,
        ],
      );

    return updated.rows[0];
  }
}