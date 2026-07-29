//==================================================================
// D:\aruna\apps\api\src\system\company-type\company-type.service.ts
//==================================================================

import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class CompanyTypeService {
  private pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "123456",
    database: process.env.DB_NAME || "aruna_db",
  });

  // ================= PUBLIC & ADMIN =================
  async findAll() {
    const { rows } = await this.pool.query(`
      SELECT
        id,
        kode,
        nama,
        description
      FROM settings.company_types
      WHERE is_active = true
      ORDER BY nama
    `);
    return rows;
  }

  // ================= ADMIN =================
  async create(data: any) {
    const { kode, nama, description } = data;

    await this.pool.query(
      `
      INSERT INTO settings.company_types
        (kode, nama, description, is_active)
      VALUES ($1, $2, $3, true)
      `,
      [kode, nama, description]
    );

    return { success: true };
  }

  // ================= ADMIN (SOFT DELETE) =================
  async delete(id: string) {
    await this.pool.query(
      `
      UPDATE settings.company_types
      SET is_active = false
      WHERE id = $1
      `,
      [id]
    );

    return { success: true };
  }
}
