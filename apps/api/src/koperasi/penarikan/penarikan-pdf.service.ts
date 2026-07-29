//=================================================================
// D:\aruna\apps\api\src\koperasi\penarikan\penarikan-pdf.service.ts
//=================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";
import { PDFDocument, StandardFonts } from "pdf-lib";

@Injectable()
export class PenarikanPdfService {
  private db = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  private baseDir = path.join(
    process.cwd(),
    "storage",
    "penarikan-pdf"
  );

  constructor() {
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async generatePdfPenarikan(auditId: string) {
    const audit = await this.db.query(
      `
      SELECT
        ap.*,
        a.nama,
        a.nomor_anggota
      FROM koperasi.audit_penarikan ap
      JOIN koperasi.anggota a ON a.id = ap.anggota_id
      WHERE ap.id = $1
      `,
      [auditId]
    );

    if (!audit.rowCount) {
      throw new NotFoundException("Audit penarikan tidak ditemukan");
    }

    const data = audit.rows[0];

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);

    let y = 780;
    const line = (text: string) => {
      page.drawText(text, {
        x: 50,
        y,
        size: 11,
        font,
      });
      y -= 18;
    };

    line("BUKTI PENARIKAN SIMPANAN & SHU");
    y -= 10;
    line(`Nama Anggota      : ${data.nama}`);
    line(`Nomor Anggota     : ${data.nomor_anggota}`);
    line(`Jenis Penarikan   : ${data.jenis_penarikan}`);
    line(`Tanggal           : ${new Date(data.created_at).toLocaleDateString("id-ID")}`);
    y -= 10;
    line(`Simpanan Pokok    : Rp ${Number(data.total_simpanan_pokok).toLocaleString("id-ID")}`);
    line(`Simpanan Wajib    : Rp ${Number(data.total_simpanan_wajib).toLocaleString("id-ID")}`);
    line(`SHU               : Rp ${Number(data.total_shu).toLocaleString("id-ID")}`);
    y -= 10;
    line(`Keterangan        : ${data.keterangan ?? "-"}`);

    const pdfBytes = await pdf.save();

    const fileName = `penarikan-${auditId}.pdf`;
    const filePath = path.join(this.baseDir, fileName);

    fs.writeFileSync(filePath, pdfBytes);

    await this.db.query(
      `
      INSERT INTO koperasi.dokumen_penarikan
        (anggota_id, audit_penarikan_id, file_path)
      VALUES ($1,$2,$3)
      `,
      [data.anggota_id, auditId, filePath]
    );

    return {
      file_name: fileName,
      file_path: filePath,
    };
  }
}