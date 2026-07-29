//=========================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-import.service.ts
//=========================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';

import { StockMovement } from '../entities/stock-movement.entity';

@Injectable()
export class StockImportService {
  constructor(
    @InjectRepository(StockMovement)
    private readonly repo: Repository<StockMovement>,
  ) {}

  private clean(val: any): string | null {
    if (val === null || val === undefined) return null;
    const v = String(val).trim();
    return v === '' ? null : v;
  }

  private num(val: any, def = 0): number {
    const n = Number(val);
    return isNaN(n) ? def : n;
  }

  private getVal(row: any, map: any, key: string) {
    const col = map[key];
    return col ? row.getCell(col).value : null;
  }

  async import(
    file: Express.Multer.File,
    payload: {
      warehouse_id: string;
      type?: 'IN' | 'OUT';
    },
  ) {
    if (!file) throw new BadRequestException('File tidak ditemukan');

    /* ================= LOAD EXCEL ================= */
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as any);

    const sheet = workbook.worksheets[0];
    if (!sheet) throw new BadRequestException('Sheet tidak ditemukan');

    /* ================= HEADER MAP ================= */
    const headerRow = sheet.getRow(1);
    const keyMap: Record<string, number> = {};

    headerRow.eachCell((cell, colNumber) => {
      const key = String(cell.value || '').trim();
      if (key) keyMap[key] = colNumber;
    });

    if (!Object.keys(keyMap).length) {
      throw new BadRequestException('Header tidak terbaca');
    }

    /* ================= LOOP ================= */
    const movements: StockMovement[] = [];

    for (let i = 2; i <= sheet.rowCount; i++) {
      const row = sheet.getRow(i);

      const product_id = this.clean(this.getVal(row, keyMap, 'product_id'));
      const variant_id = this.clean(this.getVal(row, keyMap, 'variant_id'));

      const qty = this.num(this.getVal(row, keyMap, 'qty'));
      const cost = this.num(this.getVal(row, keyMap, 'cost_per_unit'));

      if (!product_id) continue; // skip row kosong

      movements.push(
        this.repo.create({
          warehouse_id: payload.warehouse_id,
          product_id,
          variant_id: variant_id || null,

          quantity: qty,
          movement_direction: payload.type === 'OUT' ? 'OUT' : 'IN',
          movement_reason: 'import',

          cost_per_unit: cost || null,
          total_cost: qty * cost,
        }),
      );
    }

    /* ================= SAVE ================= */
    const saved = await this.repo.save(movements);

    return {
      imported: saved.length,
      data: saved,
    };
  }
}