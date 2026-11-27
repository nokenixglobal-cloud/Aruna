//===================================================================
// apps\api\src\settings\system\services\branding.service.ts
//===================================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

import { UpdateBrandingDto } from "./dto/branding.dto";

@Injectable()
export class BrandingService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  async getBranding() {
    const res = await this.pool.query(
      `SELECT * FROM branding_settings ORDER BY id DESC LIMIT 1`
    );

    if (res.rows.length === 0) {
      await this.pool.query(
        `INSERT INTO branding_settings
         (primary_color, accent_color)
         VALUES ('#0d9488', '#06b6d4')`
      );

      return this.getBranding();
    }

    return res.rows[0];
  }

  async updateBranding(
    dto: UpdateBrandingDto
  ) {
    const current =
      await this.getBranding();

    const updated =
      await this.pool.query(
        `
        UPDATE branding_settings SET
          primary_color = $1,
          accent_color = $2,
          updated_by = $3,
          updated_at = now()
        WHERE id = $4
        RETURNING *
        `,
        [
          dto.primary_color ??
            current.primary_color,

          dto.accent_color ??
            current.accent_color,

          dto.updated_by ??
            current.updated_by,

          current.id,
        ],
      );

    return updated.rows[0];
  }

  async updateLogo(path: string) {
    const current =
      await this.getBranding();

    const updated =
      await this.pool.query(
        `
        UPDATE branding_settings SET
          logo_path = $1,
          updated_at = now()
        WHERE id = $2
        RETURNING *
        `,
        [
          path,
          current.id,
        ],
      );

    return updated.rows[0];
  }

  async updateFavicon(path: string) {
    const current =
      await this.getBranding();

    const updated =
      await this.pool.query(
        `
        UPDATE branding_settings SET
          favicon_path = $1,
          updated_at = now()
        WHERE id = $2
        RETURNING *
        `,
        [
          path,
          current.id,
        ],
      );

    return updated.rows[0];
  }
}
