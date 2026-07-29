//================================================================
// D:\aruna\apps\api\src\company-hrd\absensi\lembur\lembur.service.ts
//================================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class LemburService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  /* ===================================================== */
  /* APPROVE LEMBUR */
  /* ===================================================== */
  async approve(user: any, id: string) {
    const client = await this.pool.connect();

    try {
      const result = await client.query(
        `
        SELECT *
        FROM companies.company_absensi
        WHERE id = $1
        AND deleted_at IS NULL
        `,
        [id],
      );

      if (!result.rows.length) {
        throw new NotFoundException('Data lembur tidak ditemukan');
      }

      if (result.rows[0].lembur_status !== 'pending') {
        throw new BadRequestException('Lembur tidak dalam status pending');
      }

      await client.query(
        `
        UPDATE companies.company_absensi
        SET lembur_status = 'approved',
            updated_at = NOW(),
            updated_by = $1
        WHERE id = $2
        `,
        [user.id, id],
      );

      return { message: 'Lembur disetujui' };
    } finally {
      client.release();
    }
  }

  /* ===================================================== */
  /* REJECT LEMBUR */
  /* ===================================================== */
  async reject(user: any, id: string) {
    const client = await this.pool.connect();

    try {
      const result = await client.query(
        `
        SELECT *
        FROM companies.company_absensi
        WHERE id = $1
        AND deleted_at IS NULL
        `,
        [id],
      );

      if (!result.rows.length) {
        throw new NotFoundException('Data lembur tidak ditemukan');
      }

      if (result.rows[0].lembur_status !== 'pending') {
        throw new BadRequestException('Lembur tidak dalam status pending');
      }

      await client.query(
        `
        UPDATE companies.company_absensi
        SET lembur_status = 'rejected',
            updated_at = NOW(),
            updated_by = $1
        WHERE id = $2
        `,
        [user.id, id],
      );

      return { message: 'Lembur ditolak' };
    } finally {
      client.release();
    }
  }
}