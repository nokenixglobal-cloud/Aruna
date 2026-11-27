//============================================================================
// apps\api\src\productions\products\services\product-template.service.ts
//============================================================================

import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ProductTemplateService {
  async generateTemplate(): Promise<Buffer> {

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Template');

    /* ================= HEADER ROW 1 ================= */
    ws.addRow([
      "SKU","Kategori Produk","Jenis Produk","Nama Produk","Merek",
      "Varian (pilih salah satu)","","",
      "Satuan 1","Satuan 2","Satuan 3",
      "Barcode Satuan 1","Barcode Satuan 2","Barcode Satuan 3",
      "Konversi Satuan 1","Konversi Satuan 2","Konversi Satuan 3",
      "Harga Pokok Satuan 1","Harga Pokok Satuan 2","Harga Pokok Satuan 3",
      "Harga Jual Satuan 1","Harga Jual Satuan 2","Harga Jual Satuan 3",
      "Stock Awal Satuan Dasar","Stock Minimum",
      "Berat per Satuan Dasar (kg)",
      "Kode Gudang","Kode Showcase","Kode Supplier",
    ]);

    /* ================= HEADER ROW 2 ================= */
    ws.addRow([
      "","","","","",
      "Warna","Ukuran","Dimensi",
      "","","",
      "","","",
      "","","",
      "","","",
      "","","",
      "","",
      "",
      "","",
    ]);

    // Sample 1 — Varian WARNA
    ws.addRow([
      "SKU-001","ATK","Pulpen","Pulpen Pilot","Pilot",
      "Hitam","","",
      "PCS","BOX","",
      "1111111111111","1111111111112","",
      1,12,"",
      2000,20000,"",
      3000,25000,"",
      100,10,0.10,
      "GDG-01","ETL-01","SUP-01",
    ]);

    // Sample 2 — Varian UKURAN
    ws.addRow([
      "SKU-002","ATK","Kertas","Buku Tulis","Sinar Dunia",
      "","A5","",
      "PCS","PACK","",
      "2111111111111","2111111111112","",
      1,10,"",
      5000,45000,"",
      7000,60000,"",
      50,5,0.25,
      "GDG-01","ETL-02","SUP-01",
    ]);

    // Sample 3 — Varian DIMENSI
    ws.addRow([
      "SKU-003","Furniture","Rak","Rak Besi","ProRack",
      "","","60x30x120 cm",
      "PCS","","",
      "3111111111111","","",
      1,"","",
      250000,"","",
      350000,"","",
      10,2,1.50,
      "GDG-02","ETL-03","SUP-02",
    ]);

    /* ================= MERGE ================= */
    ws.mergeCells('F1:H1'); // Varian

    // merge non-variant (biar tidak dobel)
    const mergeCols = [
      'A','B','C','D','E',
      'I','J','K',
      'L','M','N',
      'O','P','Q',
      'R','S','T',
      'U','V','W',
      'X','Y','Z',
      'AA','AB','AC'
    ];

    mergeCols.forEach(col => {
      ws.mergeCells(`${col}1:${col}2`);
    });

    /* ================= STYLE HEADER ================= */
    [1, 2].forEach(rowNum => {
      const row = ws.getRow(rowNum);

      row.eachCell(cell => {
        cell.font = { bold: true };

        cell.alignment = {
          vertical: 'middle',
          horizontal: 'center',
        };

        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'E7F3FF' }, // biru muda
        };

        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    /* ================= AUTO WIDTH ================= */
    ws.columns.forEach(col => {
      col.width = 18;
    });

    ws.getColumn(26).width = 30;
    ws.getColumn(26).numFmt = '0.00';

    /* ================= FREEZE HEADER ================= */
    ws.views = [
      { state: 'frozen', ySplit: 2 }
    ];

    const buffer = await wb.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
