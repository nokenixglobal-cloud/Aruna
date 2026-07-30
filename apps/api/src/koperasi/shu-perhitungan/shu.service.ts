//==================================================
// apps\api\src\koperasi\shu-perhitungan\shu.service.ts
//==================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { ShuPerhitungan } from "./entities/shu-perhitungan.entity";
import { ShuAnggota } from "./entities/shu-anggota.entity";

@Injectable()
export class ShuService {
  constructor(
    @InjectRepository(ShuPerhitungan)
    private readonly perhitunganRepo: Repository<ShuPerhitungan>,

    @InjectRepository(ShuAnggota)
    private readonly anggotaRepo: Repository<ShuAnggota>,

    private readonly dataSource: DataSource,
  ) {}

  // ================= GENERATE REAL =================
  async generate(
    shu_pengaturan_id: string,
    total_shu: number,
    userId: string
  ) {
    return this.dataSource.transaction(async (manager) => {

      // 1️⃣ buat header SHU
      const periodeTahun = new Date().getFullYear();
      const header = manager.create(ShuPerhitungan, {
        shu_pengaturan_id,
        periode_tahun: periodeTahun,
        total_shu,
        status: "draft",
        dihitung_at: new Date(),
      });
      const savedHeader = await manager.save(header);

      // 2️⃣ ambil data REAL anggota + simpanan
      const rows = await manager.query(`
        SELECT
          a.id AS anggota_id,
          a.nomor_anggota,
          a.nama,
          COALESCE(SUM(s.debit - s.kredit), 0) AS total_simpanan
        FROM koperasi.anggota a
        JOIN koperasi.simpanan_anggota s
          ON s.anggota_id = a.id
        GROUP BY a.id, a.nomor_anggota, a.nama;
      `);

      if (!rows.length) {
        throw new NotFoundException("Tidak ada data simpanan anggota");
      }

      // 3️⃣ hitung total bobot
      const totalBobot = rows.reduce(
        (sum: number, r: any) => sum + Number(r.total_simpanan),
        0
      );

      // 4️⃣ simpan SHU per anggota
      for (const r of rows) {
        const bobot = Number(r.total_simpanan) / totalBobot;
        const nilaiShu = Math.round(bobot * total_shu);

        const detail = manager.create(ShuAnggota, {
          shu_perhitungan_id: savedHeader.id,
          anggota_id: r.anggota_id,
          nomor_anggota: r.nomor_anggota,
          nama_anggota: r.nama,
          total_simpanan: Number(r.total_simpanan),
          bobot,
          nominal_shu: nilaiShu,
          status_anggota: "belum",
        });

        await manager.save(detail);
      }

      return savedHeader;
    });
  }

  // ================= LOCK =================
  async lock(id: string, userId: string) {
    const res = await this.perhitunganRepo.update(
      { id, status: "draft" },
      {
        status: "terkunci",
        dikunci_at: new Date(),
        dikunci_by: userId,
      }
    );

    if (!res.affected) {
      throw new NotFoundException("SHU tidak ditemukan atau sudah terkunci");
    }

    return { success: true };
  }

  // ================= ACTIVE =================
  findActive() {
    return this.perhitunganRepo.findOne({
      where: [
        { status: "draft" },
        { status: "terkunci" },
      ],
      order: { dihitung_at: "DESC" },
    });
  }

  // ================= PER ANGGOTA =================
  async findShuAnggota(shuPerhitunganId: string) {
    return this.dataSource.query(`
      SELECT
        sa.id,
        sa.anggota_id,
        a.nomor_anggota,
        a.nama AS nama_anggota,
        sa.total_simpanan,
        sa.bobot,
        sa.nominal_shu,
        sa.status_anggota,
        sa.status_pencairan
      FROM koperasi.shu_anggota sa
      JOIN koperasi.anggota a
        ON a.id = sa.anggota_id
      WHERE sa.shu_perhitungan_id = $1
      ORDER BY a.nomor_anggota
    `, [shuPerhitunganId]);
  }

  // ================= RIWAYAT =================  
async findRiwayat() {
  return this.perhitunganRepo.query(
    `
    SELECT
      sp.periode_tahun AS tahun_buku,
      sp.total_shu,
      COUNT(sa.id)::int AS jumlah_anggota,
      sp.status,
      sp.dikunci_by
    FROM koperasi.shu_perhitungan sp
    LEFT JOIN koperasi.shu_anggota sa
      ON sa.shu_perhitungan_id = sp.id
    GROUP BY sp.id
    ORDER BY sp.periode_tahun DESC
    `
  );
}
}
