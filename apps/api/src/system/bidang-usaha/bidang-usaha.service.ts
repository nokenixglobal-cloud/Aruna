//==================================================================
// D:\aruna\apps\api\src\system\bidang-usaha\bidang-usaha.service.ts
//==================================================================

import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class BidangUsahaService {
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
        sector_uuid,
        kode,
        nama,
        icon,
        description,
        is_active,
        sort_order
      FROM operations.bidang_usaha
      WHERE is_active = true
      ORDER BY sort_order, nama
    `);

    return rows;
  }

  // ================= ADMIN =================
  async create(data: any) {
    const { kode, nama, icon, description } = data;

    await this.pool.query(
      `
      INSERT INTO operations.bidang_usaha
        (kode, nama, icon, description, is_active)
      VALUES ($1, $2, $3, $4, true)
      `,
      [kode, nama, icon, description]
    );

    return { success: true };
  }

  // ================= ADMIN =================
  async delete(sector_uuid: string) {
    await this.pool.query(
      `
      DELETE FROM operations.bidang_usaha
      WHERE sector_uuid = $1
      `,
      [sector_uuid]
    );

    return { success: true };
  }
}
