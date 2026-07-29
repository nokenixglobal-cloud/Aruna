//==============================================================
// D:\aruna\apps\api\src\koperasi\rat\rat-jadwal.service.ts
//==============================================================

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class RatJadwalService {
  constructor(private readonly db: DataSource) {}

    async findAll(companyId: string) {
    const data = await this.db.query(
        `
        SELECT
        id,
        tahun_buku,
        tanggal_mulai,
        tanggal_selesai,
        lokasi,
        media,
        status
        FROM koperasi.rat_jadwal
        WHERE company_id = $1
        ORDER BY tahun_buku DESC, created_at DESC
        `,
        [companyId]
    );

    return { data };
    }

  async create(companyId: string, payload: any) {
    const existing = await this.db.query(
      `
      SELECT 1
      FROM koperasi.rat_jadwal
      WHERE company_id = $1
        AND tahun_buku = $2
        AND status IN ('draft','berjalan')
      LIMIT 1
      `,
      [companyId, payload.tahun_buku]
    );

    if (existing.length) {
      throw new BadRequestException(
        "RAT untuk tahun buku ini sudah ada"
      );
    }

    const [data] = await this.db.query(
      `
      INSERT INTO koperasi.rat_jadwal (
        company_id,
        tahun_buku,
        tanggal_mulai,
        tanggal_selesai,
        lokasi,
        media,
        status
      ) VALUES ($1,$2,$3,$4,$5,$6,'draft')
      RETURNING *
      `,
      [
        companyId,
        payload.tahun_buku,
        payload.tanggal_mulai ?? null,
        payload.tanggal_selesai ?? null,
        payload.lokasi ?? "-",
        payload.media ?? "Offline",
      ]
    );

    return data;
  }

  async update(id: string, companyId: string, payload: any) {
    const [existing] = await this.db.query(
      `
      SELECT id
      FROM koperasi.rat_jadwal
      WHERE id = $1 AND company_id = $2
      `,
      [id, companyId]
    );

    if (!existing) {
      throw new NotFoundException("Jadwal RAT tidak ditemukan");
    }

    const [data] = await this.db.query(
      `
      UPDATE koperasi.rat_jadwal
      SET
        tanggal_mulai   = $1,
        tanggal_selesai = $2,
        lokasi          = $3,
        media           = $4,
        status          = $5,
        updated_at      = now()
      WHERE id = $6
      RETURNING *
      `,
      [
        payload.tanggal_mulai ?? null,
        payload.tanggal_selesai ?? null,
        payload.lokasi ?? "-",
        payload.media ?? "Offline",
        payload.status ?? "draft",
        id,
      ]
    );

    return data;
  }

  async remove(id: string, companyId: string) {
    const { rowCount } = await this.db.query(
      `
      DELETE FROM koperasi.rat_jadwal
      WHERE id = $1 AND company_id = $2
      `,
      [id, companyId]
    );

    if (!rowCount) {
      throw new NotFoundException("Jadwal RAT tidak ditemukan");
    }

    return { success: true };
  }
}