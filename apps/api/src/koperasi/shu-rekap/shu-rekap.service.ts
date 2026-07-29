//==============================================================
// D:\aruna\apps\api\src\koperasi\shu-rekap\shu-rekap.service.ts
//==============================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class ShuRekapService {
  constructor(private readonly db: DataSource) {}

	async findByTahun(companyId: string, tahun: number) {
		const [data] = await this.db.query(
			`
			SELECT *
			FROM koperasi.shu_rekap
			WHERE company_id = $1
				AND tahun_buku = $2
			LIMIT 1
			`,
			[companyId, tahun]
		);

		return data || null;
	}


  async createOrUpdate(payload: {
    company_id: string;
    tahun_buku: number;
    total_shu: number;
    sumber_data?: string;
    keterangan?: string;
  }) {
    const [data] = await this.db.query(
      `
      INSERT INTO koperasi.shu_rekap
        (company_id, tahun_buku, total_shu, sumber_data, keterangan)
      VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (company_id, tahun_buku)
      DO UPDATE SET
        total_shu = EXCLUDED.total_shu,
        sumber_data = EXCLUDED.sumber_data,
        keterangan = EXCLUDED.keterangan,
        status = 'final',
        updated_at = now()
      RETURNING *
      `,
      [
        payload.company_id,
        payload.tahun_buku,
        payload.total_shu,
        payload.sumber_data ?? null,
        payload.keterangan ?? null,
      ]
    );

    return data;
  }

  async lock(id: string) {
    const [data] = await this.db.query(
      `
      UPDATE koperasi.shu_rekap
      SET status = 'terkunci',
          locked_at = now()
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    return data;
  }
}
