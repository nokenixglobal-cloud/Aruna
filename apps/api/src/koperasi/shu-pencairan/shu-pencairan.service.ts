//=============================================================
// apps\api\src\koperasi\shu-pencairan\shu-pencairan.service.ts
//=============================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ShuAnggota } from "../shu-perhitungan/entities/shu-anggota.entity";

@Injectable()
export class ShuPencairanService {
  constructor(
    @InjectRepository(ShuAnggota)
    private readonly repo: Repository<ShuAnggota>,
  ) {}

  // LIST pencairan
	async findAll(shuPerhitunganId: string) {
		return this.repo.query(
			`
			SELECT
				sa.id AS shu_anggota_id,

				-- DATA ANGGOTA (YANG DITAMPILKAN)
				a.nomor_anggota,
				a.nama,
				a.email,
				a.no_hp,
				a.status,

				-- DATA SHU
				sa.nominal_shu,
				sa.status_pencairan,
				sa.metode_pencairan

			FROM koperasi.shu_anggota sa
			JOIN koperasi.anggota a
				ON a.id = sa.anggota_id
			WHERE sa.shu_perhitungan_id = $1
			ORDER BY a.nomor_anggota ASC
			`,
			[shuPerhitunganId]
		);
	}

  // List Detail	
	async findDetail(shuAnggotaId: string) {
		const [data] = await this.repo.query(
			`
			SELECT
				sa.id AS shu_anggota_id,
				a.nomor_anggota,
				a.nama,
				a.email,
				a.no_hp,
				sa.nominal_shu,
				sa.metode_pencairan,
				sa.status_pencairan
			FROM koperasi.shu_anggota sa
			JOIN koperasi.anggota a
				ON a.id = sa.anggota_id
			WHERE sa.id = $1
			LIMIT 1
			`,
			[shuAnggotaId]
		);

		return data ?? null;
	}	
  // SUMMARY (untuk StatCard)
	async summary(shuPerhitunganId: string) {
		const rows = await this.repo.find({
			where: { shu_perhitungan_id: shuPerhitunganId },
		});

		const [header] = await this.repo.query(
			`
			SELECT
				periode_tahun,
				status,
				total_shu
			FROM koperasi.shu_perhitungan
			WHERE id = $1
			LIMIT 1
			`,
			[shuPerhitunganId]
		);

		const anggota_belum_cair = rows.filter(
			r => r.status_pencairan !== "cair"
		).length;

		return {
			periode: header?.periode_tahun ?? "-",
			status: header?.status ?? "-",
			total_shu: Number(header?.total_shu ?? 0),
			anggota_belum_cair,
		};
	}

  // UPDATE STATUS
  async updateStatus(id: string, status: "proses" | "cair") {
    await this.repo.update({ id }, { status_pencairan: status });
    return { success: true };
  }
}