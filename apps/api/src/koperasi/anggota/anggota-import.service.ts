//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\anggota-import.service.ts
//==========================================================

import { Injectable, BadRequestException } from "@nestjs/common";
import * as ExcelJS from "exceljs";
import { AnggotaService } from "./anggota.service";

@Injectable()
export class AnggotaImportService {
  constructor(
    private readonly anggotaService: AnggotaService
  ) {}

  private clean(val: any): string | undefined {
    if (val === null || val === undefined) return undefined;
    const str = String(val).trim();
    return str === "" ? undefined : str;
  }

  private getVal(row: any, map: any, key: string) {
    const col = map[key];
    return col ? row.getCell(col).value : null;
  }

  async importExcel(
    file: Express.Multer.File,
    companyId: string
  ) {
    if (!file) {
      throw new BadRequestException("File Excel tidak ditemukan");
    }

    /* ================= LOAD EXCEL ================= */
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as any);

    const sheet = workbook.worksheets[0];
    if (!sheet) throw new BadRequestException("Sheet tidak ditemukan");

    /* ================= HEADER MAP ================= */
    const headerRow = sheet.getRow(1); // diasumsikan 1 header
    const keyMap: Record<string, number> = {};

    headerRow.eachCell((cell, colNumber) => {
      const key = String(cell.value || "").trim();
      if (key) keyMap[key] = colNumber;
    });

    if (!Object.keys(keyMap).length) {
      throw new BadRequestException("Header tidak terbaca");
    }

    /* ================= COUNTER ================= */
    let success = 0;
    let skipped = 0;
    let failed = 0;

    const errors: any[] = [];

    /* ================= LOOP ================= */
    for (let i = 2; i <= sheet.rowCount; i++) {
      const row = sheet.getRow(i);
      const rowNumber = i;

      try {
        /* ================= NORMALIZE ================= */
        const nik = this.clean(this.getVal(row, keyMap, "nik"));
        const nama = this.clean(this.getVal(row, keyMap, "nama"));

        /* ================= VALIDASI ================= */
        if (!nik) {
          skipped++;
          errors.push({ row: rowNumber, message: "NIK wajib diisi" });
          continue;
        }

        if (!nama) {
          skipped++;
          errors.push({ row: rowNumber, message: "Nama wajib diisi" });
          continue;
        }

        /* ================= DUPLIKAT ================= */
        const existing = await this.anggotaService.findByNik(
          nik,
          companyId
        );

        if (existing) {
          skipped++;
          errors.push({
            row: rowNumber,
            message: "NIK sudah terdaftar (dilewati)",
          });
          continue;
        }

        /* ================= CREATE ================= */
        await this.anggotaService.create(
          {
            nomor_anggota: this.clean(this.getVal(row, keyMap, "nomor_anggota")),
            nama,
            nik,
            jenis_kelamin: this.clean(this.getVal(row, keyMap, "jenis_kelamin")),
            tempat_lahir: this.clean(this.getVal(row, keyMap, "tempat_lahir")),
            tanggal_lahir: this.clean(this.getVal(row, keyMap, "tanggal_lahir")),
            no_hp: this.clean(this.getVal(row, keyMap, "no_hp")),
            email: this.clean(this.getVal(row, keyMap, "email")),
            alamat: this.clean(this.getVal(row, keyMap, "alamat")),
            provinsi_id: this.clean(this.getVal(row, keyMap, "provinsi_id")),
            kabupaten_id: this.clean(this.getVal(row, keyMap, "kabupaten_id")),
            kecamatan_id: this.clean(this.getVal(row, keyMap, "kecamatan_id")),
            desa_id: this.clean(this.getVal(row, keyMap, "desa_id")),
            jenis_keanggotaan: this.clean(this.getVal(row, keyMap, "jenis_keanggotaan")) as any,
            tanggal_gabung: this.clean(this.getVal(row, keyMap, "tanggal_gabung")),
            catatan_admin: this.clean(this.getVal(row, keyMap, "catatan_admin")),
          },
          companyId,
          { skipMutasi: true }
        );

        success++;
      } catch (err: any) {
        failed++;
        errors.push({
          row: rowNumber,
          message: err?.message || "Gagal import",
        });
      }
    }

    /* ================= RESPONSE ================= */
    return {
      total: sheet.rowCount - 1,
      success,
      skipped,
      failed,
      errors,
    };
  }
}