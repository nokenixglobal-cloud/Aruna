//=================================================================
// D:\aruna\apps\api\src\settings\system\services\format-settings.service.ts
//=================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FormatSettings } from "../entities/format-settings.entity";
import { UpdateFormatSettingsDto } from "../dto/format-settings.dto";

@Injectable()
export class FormatSettingsService {
  constructor(
    @InjectRepository(FormatSettings)
    private readonly repo: Repository<FormatSettings>,
  ) {}

  // ================= GET =================
  async getSettings(): Promise<FormatSettings> {
    const rows = await this.repo.find({
      order: { created_at: "ASC" },
      take: 1,
    });

    let row = rows[0];

    if (!row) {
      row = this.repo.create({
        thousand_separator: ".",
        decimal_separator: ",",
        decimal_digits: 2,
        currency_symbol: "Rp",
        currency_position: "before",
        currency_space: true,
        percent_decimal: 2,
      });

      row = await this.repo.save(row);
    }

    return row;
  }

  // ================= UPDATE =================
  async updateSettings(
    dto: UpdateFormatSettingsDto,
  ): Promise<FormatSettings> {
    const rows = await this.repo.find({
      order: { created_at: "ASC" },
      take: 1,
    });

    let row = rows[0];

    if (!row) {
      row = this.repo.create({
        thousand_separator: ".",
        decimal_separator: ",",
        decimal_digits: 2,
        currency_symbol: "Rp",
        currency_position: "before",
        currency_space: true,
        percent_decimal: 2,
      });
    }

    row.thousand_separator = dto.thousand_separator;
    row.decimal_separator = dto.decimal_separator;
    row.decimal_digits = dto.decimal_digits;
    row.currency_symbol = dto.currency_symbol;
    row.currency_position = dto.currency_position;
    row.currency_space = dto.currency_space;
    row.percent_decimal = dto.percent_decimal;

    return await this.repo.save(row);
  }
}
