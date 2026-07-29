//================================================================
// D:\aruna\apps\api\src\company-hrd\absensi\absensi.repository.ts
//================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class AbsensiRepository {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  async getClient() {
    return this.pool.connect();
  }

  async findManpowerByUser(client: any, userId: string) {
    return client.query(
      `
      SELECT id, company_id
      FROM companies.company_manpower
      WHERE user_id = $1
      AND is_active = true
      LIMIT 1
      `,
      [userId],
    );
  }

  async findByDate(client: any, company_id: string, date: string) {
    return client.query(
      `
      SELECT a.*, m.nama, m.jabatan_name
      FROM companies.company_absensi a
      JOIN companies.company_manpower m
        ON m.id = a.manpower_id
      WHERE a.company_id = $1
      AND a.tanggal = $2
      AND a.deleted_at IS NULL
      ORDER BY a.jam_masuk ASC
      `,
      [company_id, date],
    );
  }
}