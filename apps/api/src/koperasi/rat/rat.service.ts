//==============================================================
// D:\aruna\apps\api\src\koperasi\rat\rat.service.ts
//==============================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import { DataSource } from "typeorm";
import PDFDocument from "pdfkit";

@Injectable()
export class RatService {
  constructor(private readonly db: DataSource) {}

  /* ================= LIST JADWAL RAT ================= */

async findJadwal(companyId: string) {
  const data = await this.db.query(
    `
    SELECT
      ap.id,
      ap.year AS tahun_buku,
      NULL    AS tanggal_mulai,
      NULL    AS tanggal_selesai,
      '-'     AS lokasi,
      'Offline' AS media
    FROM settings.accounting_periods ap
    WHERE ap.company_id = $1
    ORDER BY ap.year DESC
    `,
    [companyId]
  );

  return { data };
}

  /* ================= FIND BY TAHUN ================= */

async findByTahun(companyId: string, tahun: number) {
  const [rat] = await this.db.query(
    `
    SELECT
      tahun_buku,
      status AS status_rat,
      sumber_data,
      locked_at
    FROM koperasi.rat
    WHERE company_id = $1
      AND tahun_buku = $2
    LIMIT 1
    `,
    [companyId, tahun]
  );

  if (!rat) return null;

  return {
    tahun_buku: rat.tahun_buku,
    status_rat: rat.status_rat,
    sumber_data: rat.sumber_data,
    legal: {
      terkunci: !!rat.locked_at,
    },
  };
}

/* ================= FIND ACTIVE (FINAL FULL) ================= */

async findActive(companyId: string) {
  // 1️⃣ Ambil RAT aktif (kalau sudah ada)
  const [rat] = await this.db.query(
    `
    SELECT
      r.tahun_buku,
      r.status AS status_rat,
      r.sumber_data,
      r.locked_at
    FROM koperasi.rat r
    JOIN settings.accounting_periods ap
      ON ap.company_id = r.company_id
     AND ap.year = r.tahun_buku
     AND ap.status = 'open'
    WHERE r.company_id = $1
    ORDER BY r.tahun_buku DESC
    LIMIT 1
    `,
    [companyId]
  );

  // 2️⃣ Hitung anggota aktif (SELALU)
  const [{ count }] = await this.db.query(
    `
    SELECT COUNT(*)::int AS count
    FROM koperasi.anggota
    WHERE company_id = $1
      AND status = 'aktif'
    `,
    [companyId]
  );

  // 3️⃣ Tentukan tahun buku
  let tahunBuku: number | null = null;

  if (rat) {
    tahunBuku = rat.tahun_buku;
  } else {
    const [periode] = await this.db.query(
      `
      SELECT year
      FROM settings.accounting_periods
      WHERE company_id = $1
        AND status = 'open'
      ORDER BY year DESC
      LIMIT 1
      `,
      [companyId]
    );

    if (!periode) return null;
    tahunBuku = periode.year;
  }

  // 4️⃣ Ambil pengaturan SHU (status AKTIF, ditampilkan di RAT)
  const [shuSetting] = await this.db.query(
    `
    SELECT
      persen_cadangan,
      persen_jasa_anggota,
      persen_pengurus,
      persen_dana_sosial,
      bobot_simpanan,
      bobot_partisipasi,
      status
    FROM koperasi.shu_pengaturan
    WHERE company_id = $1
      AND tahun_buku = $2
    LIMIT 1
    `,
    [companyId, tahunBuku]
  );
  
  const [simpananSetting] = await this.db.query(
    `
    SELECT
      simpanan_pokok,
      simpanan_wajib,
      bunga_sukarela,
      periode_bunga,
      denda_telat,
      auto_potong_shu
    FROM koperasi.simpanan_pengaturan
    WHERE company_id = $1
      AND tahun_buku = $2
      AND status = 'aktif'
    LIMIT 1
    `,
    [companyId, tahunBuku]
  );

  // 5️⃣ Return ke FE
  return {
    tahun_buku: tahunBuku,
    status_rat: rat ? rat.status_rat : 'draft',
    sumber_data: rat ? rat.sumber_data : 'awal_tahun',
    jumlah_anggota_aktif: count,

    shu: shuSetting
      ? {
          status: shuSetting.status, // aktif
          cadangan: Number(shuSetting.persen_cadangan),
          jasa_anggota: Number(shuSetting.persen_jasa_anggota),
          pengurus: Number(shuSetting.persen_pengurus),
          dana_sosial: Number(shuSetting.persen_dana_sosial),
        }
      : null,

    perhitungan: shuSetting
      ? {
          bobot_simpanan: Number(shuSetting.bobot_simpanan),
          bobot_partisipasi: Number(shuSetting.bobot_partisipasi),
        }
      : null,
    simpanan: simpananSetting
      ? {
          simpanan_pokok: Number(simpananSetting.simpanan_pokok),
          simpanan_wajib: Number(simpananSetting.simpanan_wajib),
          bunga_sukarela: Number(simpananSetting.bunga_sukarela),
          periode_bunga: Number(simpananSetting.periode_bunga),
          denda_telat: Number(simpananSetting.denda_telat),
          auto_potong_shu: simpananSetting.auto_potong_shu,
        }
      : null,

    legal: {
      terkunci: rat ? !!rat.locked_at : false,
    },
  };
}
  /* ================= EXPORT PDF ================= */

  async exportPdf(companyId: string): Promise<Buffer> {
    const rat = await this.findActive(companyId);

    if (!rat) {
      throw new BadRequestException("RAT aktif tidak ditemukan");
    }

    if (!rat.legal.terkunci) {
      throw new BadRequestException("RAT belum disahkan");
    }

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const buffers: Buffer[] = [];

    doc.on("data", buffers.push.bind(buffers));
    doc.on("end", () => null);

    doc
      .fontSize(16)
      .text("RAPAT ANGGOTA TAHUNAN (RAT)", { align: "center" })
      .moveDown();

    doc.fontSize(11);
    doc.text(`Tahun Buku : ${rat.tahun_buku}`);
    doc.text(`Status     : ${rat.status_rat}`);
    doc.text(`Sumber Data: ${rat.sumber_data}`);
    doc.text(`Anggota Aktif: ${rat.jumlah_anggota_aktif}`);
    doc.moveDown();

    doc.text(
      "Dokumen ini merupakan hasil keputusan Rapat Anggota Tahunan dan telah disahkan.",
      { align: "justify" }
    );

    doc.moveDown(2);
    doc.text("Disahkan secara elektronik.", { align: "right" });

    doc.end();

    return Buffer.concat(buffers);
  }
}