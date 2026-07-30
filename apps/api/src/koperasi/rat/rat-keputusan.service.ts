// =====================================================
// apps\api\src\koperasi\rat\rat-keputusan.service.ts
// =====================================================
import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

const JENIS_ALLOWED = ['voting', 'aklamasi', 'laporan'];
const STATUS_ALLOWED = ['draft', 'aktif', 'selesai'];

@Injectable()
export class RatKeputusanService {
  constructor(private readonly db: DataSource) {}

  // =====================================================
  // HELPER OTORISASI (PENGURUS RAT SAJA)
  // =====================================================
  private ensurePengurusRat(user: any) {
    if (!user?.is_pengurus_rat) {
      throw new ForbiddenException('Hanya pengurus RAT yang berhak');
    }
  }

  // =====================================================
  // LIST AGENDA (READ – semua anggota koperasi)
  // =====================================================
  async list(user: any, ratJadwalId: string) {
    if (!ratJadwalId) {
      throw new BadRequestException('RAT Jadwal wajib');
    }

    return this.db.query(
      `
      SELECT
        id,
        judul,
        deskripsi,
        jenis,
        status,
        hasil,
        urutan
      FROM koperasi.rat_keputusan
      WHERE rat_jadwal_id = $1
        AND company_id = $2
      ORDER BY urutan ASC
      `,
      [ratJadwalId, user.company_id],
    );
  }

  // =====================================================
  // CREATE AGENDA (PENGURUS RAT SAJA)
  // =====================================================
  async create(user: any, body: any) {
    this.ensurePengurusRat(user);

    if (!body.judul || !body.rat_jadwal_id) {
      throw new BadRequestException('Data tidak lengkap');
    }

    if (body.jenis && !JENIS_ALLOWED.includes(body.jenis)) {
      throw new BadRequestException('Jenis agenda tidak valid');
    }

    await this.db.query(
      `
      INSERT INTO koperasi.rat_keputusan (
        rat_jadwal_id,
        company_id,
        judul,
        deskripsi,
        jenis,
        status,
        urutan,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, 'draft', $6, $7)
      `,
      [
        body.rat_jadwal_id,
        user.company_id,
        body.judul,
        body.deskripsi ?? null,
        body.jenis ?? 'voting',
        body.urutan ?? 1,
        user.id,
      ],
    );

    return { success: true };
  }

  // =====================================================
  // UPDATE AGENDA (PENGURUS RAT SAJA)
  // =====================================================
  async update(user: any, id: string, body: any) {
    this.ensurePengurusRat(user);

    if (!id || !body.rat_jadwal_id) {
      throw new BadRequestException('ID dan RAT Jadwal wajib');
    }

    if (body.jenis && !JENIS_ALLOWED.includes(body.jenis)) {
      throw new BadRequestException('Jenis agenda tidak valid');
    }

    if (body.status && !STATUS_ALLOWED.includes(body.status)) {
      throw new BadRequestException('Status agenda tidak valid');
    }

    const result = await this.db.query(
      `
      UPDATE koperasi.rat_keputusan
      SET
        judul = $1,
        deskripsi = $2,
        jenis = $3,
        status = $4,
        urutan = $5,
        updated_at = now()
      WHERE id = $6
        AND rat_jadwal_id = $7
        AND company_id = $8
      `,
      [
        body.judul,
        body.deskripsi ?? null,
        body.jenis ?? 'voting',
        body.status ?? 'draft',
        body.urutan ?? 1,
        id,
        body.rat_jadwal_id,
        user.company_id,
      ],
    );

    if (result.rowCount === 0) {
      throw new BadRequestException('Agenda tidak ditemukan');
    }

    return { success: true };
  }

  // =====================================================
  // DELETE AGENDA (PENGURUS RAT SAJA)
  // =====================================================
  async remove(user: any, id: string, ratJadwalId: string) {
    this.ensurePengurusRat(user);

    if (!id || !ratJadwalId) {
      throw new BadRequestException('ID dan RAT Jadwal wajib');
    }

    const result = await this.db.query(
      `
      DELETE FROM koperasi.rat_keputusan
      WHERE id = $1
        AND rat_jadwal_id = $2
        AND company_id = $3
      `,
      [id, ratJadwalId, user.company_id],
    );

    if (result.rowCount === 0) {
      throw new BadRequestException('Agenda tidak ditemukan');
    }

    return { success: true };
  }
}