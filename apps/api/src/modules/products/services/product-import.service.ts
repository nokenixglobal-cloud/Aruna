//==========================================================================
// apps\api\src\modules\products\services\product-import.service.ts
//==========================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import * as ExcelJS from 'exceljs';

import { ProductsRepository } from '../repositories/products.repository';
import { ProductVariantsRepository } from '../repositories/product-variants.repository';
import { ProductEntity } from '../entities/product.entity';
import { ProductsService } from './products.service';
import { WarehouseEntity } from '../../inventory/warehouses/entities/warehouses.entity';

@Injectable()
export class ProductImportService {
  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly variantsRepo: ProductVariantsRepository,
    private readonly productsService: ProductsService,
  ) {}

  private clean(val: any): string | null {
    if (val === null || val === undefined) return null;
    let v = String(val).replace(/\u00A0/g, '').trim();
    return v === '' ? null : v;
  }

  private num(val: any, def = 0): number {
    if (val === null || val === undefined) return def;
    if (typeof val === 'object' && val?.result !== undefined) {
      val = val.result;
    }
    let str = String(val).trim().replace(/[^0-9.-]/g, '');
    let n = parseFloat(str);
    if (isNaN(n)) return def;
    return Number(n.toFixed(2)); 
  }

  private normalize(val: any) {
    return String(val || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  private getRowValue(row: any, keyMap: any, key: string) {
    const col = keyMap[this.normalize(key)];
    if (!col) return null;

    const cell = row.getCell(col).value;

    if (typeof cell === 'object' && cell !== null) {
      if ('result' in cell) return cell.result;
      if ('text' in cell) return cell.text;
      if ('richText' in cell) return cell.richText.map((r: any) => r.text).join('');
    }

    return cell;
  }

  async import(file: Express.Multer.File, user: any, unit_uuid: string) {
    if (!file) throw new BadRequestException('File tidak ada');

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as any);

    const sheet = workbook.worksheets[0];
    if (!sheet) throw new BadRequestException('Sheet tidak ditemukan');

    /* ================= HEADER ================= */
    const headerRow1 = sheet.getRow(1);
    const headerRow2 = sheet.getRow(2);
    const keyMap: Record<string, number> = {};

    for (let col = 1; col <= sheet.columnCount; col++) {
      const cell1 = headerRow1.getCell(col);
      const cell2 = headerRow2.getCell(col);

      let raw1: any = cell1.text || cell1.value;
      let raw2: any = cell2.text || cell2.value;

      if (!raw1 && cell1.master) raw1 = cell1.master.text;
      if (!raw2 && cell2.master) raw2 = cell2.master.text;

      const key1 = this.normalize(raw1);
      const key2 = this.normalize(raw2);

      const isSub = key2 === 'warna' || key2 === 'ukuran' || key2 === 'dimensi';
      const finalKey = isSub ? key2 : key1;

      if (finalKey) keyMap[finalKey] = col;
    }

    if (!Object.keys(keyMap).length) {
      throw new BadRequestException('Header tidak terbaca');
    }

    /* ================= LOOP ================= */
    let totalProducts = 0;
    let totalVariants = 0;
    let failed = 0;

    const errors: any[] = [];
    const productMap = new Map<string, ProductEntity>();
    const categoryMap = new Map<string, any>();
    const typeMap = new Map<string, any>();
    const brandMap = new Map<string, any>();    

    for (let i = 3; i <= sheet.rowCount; i++) {
      const row = sheet.getRow(i);

      try {
        const name = this.clean(this.getRowValue(row, keyMap, 'nama produk'));
        if (!name) throw new Error('Nama kosong');

        const warna = this.clean(this.getRowValue(row, keyMap, 'warna'));
        const ukuran = this.clean(this.getRowValue(row, keyMap, 'ukuran'));
        const dimensi = this.clean(this.getRowValue(row, keyMap, 'dimensi'));
        const filledAttributes = [warna, ukuran, dimensi].filter(v => v);
        if (filledAttributes.length > 1) {
          throw new Error('Hanya boleh pilih 1 varian: warna / ukuran / dimensi');
        }        
        const baseSKU = this.clean(this.getRowValue(row, keyMap, 'sku'));
        const isVariant = !!(warna || ukuran || dimensi);

        /* ================= MASTER ================= */
        const categoryName = this.clean(this.getRowValue(row, keyMap, 'kategori produk')) || '';

        let category = categoryMap.get(categoryName);
        if (!category) {
          category = await this.productsService.findOrCreateCategory(
            categoryName,
            user,
            unit_uuid,
          );
        if (!category) {
          throw new Error("Kategori gagal dibuat");
        }          
          categoryMap.set(categoryName, category);
        }

        const typeName = this.clean(this.getRowValue(row, keyMap, 'jenis produk')) || '';
        let type = typeMap.get(typeName);
        if (!type) {
          type = await this.productsService.findOrCreateType(
            typeName,
            category!.id,
            user,
            unit_uuid,
          );
        if (!type) {
          throw new Error("Jenis produk gagal dibuat");
        }          
          typeMap.set(typeName, type);
          await this.productsRepo.manager.query(`
            INSERT INTO production.product_configuration
            (product_type_id, product_category_id, unit_uuid, is_active)
            VALUES ($1, $2, $3, true)
            ON CONFLICT DO NOTHING
          `, [
            type.id,
            category.id,
            unit_uuid,
          ]);          
        }

        const brandName = this.clean(this.getRowValue(row, keyMap, 'merek')) || '';
        let brand = brandMap.get(brandName);
        if (!brand) {
          brand = await this.productsService.findOrCreateBrand(
            brandName,
            user,
            unit_uuid,
          );
          brandMap.set(brandName, brand);
        }

        const supplier = await this.productsService.findOrCreateSupplier(
          this.clean(this.getRowValue(row, keyMap, 'kode supplier')) || '',
          user,
        );

        /* ================= UNITS SAFE ================= */
        const rawUnits = [
          {
            name: this.clean(this.getRowValue(row, keyMap, 'satuan 1')),
            barcode: this.clean(this.getRowValue(row, keyMap, 'barcode satuan 1')),
            convert: this.num(this.getRowValue(row, keyMap, 'konversi satuan 1'), 1),
            price: this.num(this.getRowValue(row, keyMap, 'harga jual satuan 1')),
            cost: this.num(this.getRowValue(row, keyMap, 'harga pokok satuan 1')),
          },
          {
            name: this.clean(this.getRowValue(row, keyMap, 'satuan 2')),
            barcode: this.clean(this.getRowValue(row, keyMap, 'barcode satuan 2')),
            convert: this.num(this.getRowValue(row, keyMap, 'konversi satuan 2'), 1),
            price: this.num(this.getRowValue(row, keyMap, 'harga jual satuan 2')),
            cost: this.num(this.getRowValue(row, keyMap, 'harga pokok satuan 2')),
          },
          {
            name: this.clean(this.getRowValue(row, keyMap, 'satuan 3')),
            barcode: this.clean(this.getRowValue(row, keyMap, 'barcode satuan 3')),
            convert: this.num(this.getRowValue(row, keyMap, 'konversi satuan 3'), 1),
            price: this.num(this.getRowValue(row, keyMap, 'harga jual satuan 3')),
            cost: this.num(this.getRowValue(row, keyMap, 'harga pokok satuan 3')),
          },
        ];

        const units = rawUnits.filter(u => u.name);

        if (!units.length) throw new Error('Minimal 1 satuan wajib ada');

        /* VALIDASI RINGAN (AMAN, TIDAK KAKU) */
        for (const u of units) {
          if (!u.name) continue;

          if (!u.price && !isVariant) {
            throw new Error(`Harga kosong di ${u.name}`);
          }

          if (u.convert <= 0) {
            u.convert = 1;
          }
        }

        const baseUnit = await this.productsService.findOrCreateUnit(
          units[0].name!,
          user,
          unit_uuid
        );
          if (!baseUnit) {
            throw new Error("Satuan gagal dibuat");
          }

        /* ================= PRODUCT ================= */
        let product = productMap.get(name);
        if (!product) {
          const existing = await this.productsRepo.findOne({
            where: { name, unit_uuid },
          });

        if (existing) {
          product = existing;

          product.brand_id = brand?.id || null;
          product.supplier_uuid = supplier?.supplier_uuid || null;
          product.product_type_id = type.id;
          product.product_category_id = category.id;

          await this.productsRepo.save(product);

        } else {

            // 🔒 VALIDASI WAJIB
            if (!category) {
              throw new Error("Kategori wajib ada");
            }

            if (!type) {
              throw new Error("Jenis produk wajib ada");
            }

            product = this.productsRepo.create({
              name,
              sku: baseSKU || null,
              base_unit_id: baseUnit?.id || null,
              unit_uuid,
              product_type_id: type.id,
              product_category_id: category.id,
              brand_id: brand?.id || null,
              supplier_uuid: supplier?.supplier_uuid || null,
              price_mode: isVariant ? 'VARIANT' : 'SINGLE',
              price: !isVariant ? units[0].price : 0,
              cost_price: !isVariant ? units[0].cost : 0,
              is_active: true,
            });
            product = await this.productsRepo.save(product);
            totalProducts++;
          }
          productMap.set(name, product);
        }

    

        // ================= UNIT CONVERSIONS =================
        for (let idx = 1; idx < units.length; idx++) {
          const u = units[idx];

          const toUnit = await this.productsService.findOrCreateUnit(
            u.name!,
            user,
            unit_uuid
          );
            if (!toUnit) {
              throw new Error("Satuan konversi gagal dibuat");
            }          
          await this.productsRepo.manager.query(`
            INSERT INTO inventory.product_unit_conversions
            (product_id, from_unit_id, to_unit_id, multiplier, unit_uuid)
            VALUES ($1,$2,$3,$4,$5)
            ON CONFLICT (product_id, from_unit_id, to_unit_id) DO UPDATE SET
              multiplier = EXCLUDED.multiplier
          `, [
            product.id,
            baseUnit!.id,
            toUnit!.id,
            u.convert || 1,
            unit_uuid,
          ]);
        }      
        /* ================= WAREHOUSE ================= */
        const warehouseCode = this.clean(this.getRowValue(row, keyMap, 'kode gudang'));
        let warehouse: WarehouseEntity | null = null;

        if (warehouseCode) {
          warehouse = await this.productsService.findOrCreateWarehouse(
            warehouseCode,
            user,
            unit_uuid,
          );
        }

        const qty = this.num(
          this.getRowValue(row, keyMap, 'stock awal satuan dasar') ??
          this.getRowValue(row, keyMap, 'stock'),
          0,
        );
        /* ================= VARIANT ================= */
        if (isVariant) {

          const variantName = [name, warna, ukuran, dimensi].filter(Boolean).join(' - ');
          let variant = await this.variantsRepo.findOne({
            where: {
              product_id: product.id,
              name: variantName,
            },
          });

          if (!variant) {
            const created = await this.productsService.createVariant(
              product.id,
              {
                name: variantName,
                sku: [baseSKU, warna, ukuran, dimensi].filter(Boolean).join('-') || null,
                price: units[0].price || 0,
                cost_price: units[0].cost || 0,
                attributes: {
                  warna,
                  ukuran,
                  dimensi,
                },
              },
              user,
            );
            variant = created.data;
          }
      // ================= FIX UNIT VARIANT =================

      // 🔒 pastikan ada base unit (convert = 1)
      let hasBase = units.some(u => u.convert === 1);

      if (!hasBase && units.length > 0) {
        units[0].convert = 1; // fallback paksa
      }

      // 🔄 insert semua unit ke variant
      for (const u of units) {

        const unit = await this.productsService.findOrCreateUnit(
          u.name!,
          user,
          unit_uuid
        );

        const isBase = u.convert === 1;

        await this.productsRepo.manager.query(`
          INSERT INTO inventory.product_unit_prices
          (product_id, variant_id, unit_id, price, cost_price, barcode, is_default, unit_uuid)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (product_id, variant_id, unit_id) DO UPDATE SET
            price = EXCLUDED.price,
            cost_price = EXCLUDED.cost_price,
            barcode = EXCLUDED.barcode,
            is_default = EXCLUDED.is_default
        `, [
          product.id,
          variant.id,
          unit!.id,
          u.price || 0,
          u.cost || 0,
          u.barcode || null,
          isBase, // ✅ FIX UTAMA DI SINI
          unit_uuid,
        ]);
      }
        if (warehouse) {
        // ================= STOCK =================
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.inventory_stocks
          (product_id, variant_id, warehouse_id, unit_uuid, qty_on_hand, qty_available)
          VALUES ($1, $2, $3, $4, $5, $5)
        `, [product.id, variant.id, warehouse.id, unit_uuid, qty]);

        // ================= MOVEMENT =================
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.stock_movements
          (
            product_id,
            variant_id,
            movement_type,
            quantity,
            warehouse_id,
            qty_before,
            qty_after,
            movement_direction,
            movement_reason,
            cost_price,
            movement_date,
            created_at,
            unit_uuid
          )
          VALUES
          (
            $1, $2, 'IN', $3, $4, 0, $3, 'IN', 'adjustment', $5, NOW(), NOW(), $6
          )
        `, [
          product.id,
          variant.id,
          qty,
          warehouse.id,
          units[0].cost || 0,
          unit_uuid,
        ]);
      }

      totalVariants++;

    } else {
      product.price = units[0].price;
      product.cost_price = units[0].cost;

      // 🔥 DELETE DULU
      await this.productsRepo.manager.query(`
        DELETE FROM inventory.product_unit_prices
        WHERE product_id = $1
      `, [product.id]);

      // 🔥 INSERT MULTI UNIT
      for (const u of units) {

        const unit = await this.productsService.findOrCreateUnit(
          u.name!,
          user,
          unit_uuid
        );

        const isBase = u.convert === 1;

        await this.productsRepo.manager.query(`
          INSERT INTO inventory.product_unit_prices
          (product_id, variant_id, unit_id, price, cost_price, barcode, is_default, unit_uuid)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (product_id, variant_id, unit_id) DO UPDATE SET
            price = EXCLUDED.price,
            cost_price = EXCLUDED.cost_price,
            barcode = EXCLUDED.barcode,
            is_default = EXCLUDED.is_default
        `, [
          product.id,
          null, // ✅ WAJIB ADA
          unit!.id,
          u.price || 0,
          u.cost || 0,
          u.barcode || null,
          isBase,
          unit_uuid,
        ]);
      }      

      if (warehouse) {
        await this.productsRepo.manager.query(`
          INSERT INTO inventory.inventory_stocks
          (product_id, variant_id, warehouse_id, unit_uuid, qty_on_hand, qty_available)
          VALUES ($1, $2, $3, $4, $5, $5)
        `, [product.id, null, warehouse.id, unit_uuid, qty]);

        await this.productsRepo.manager.query(`
          INSERT INTO inventory.stock_movements
          (
            product_id,
            variant_id,
            movement_type,
            quantity,
            warehouse_id,
            qty_before,
            qty_after,
            movement_direction,
            movement_reason,
            cost_price,
            movement_date,
            created_at,
            unit_uuid
          )
          VALUES
          (
            $1, $2, 'IN', $3, $4, 0, $3, 'IN', 'adjustment', $5, NOW(), NOW(), $6
          )
        `, [
          product.id,
          null,
          qty,
          warehouse.id,
          units[0].cost || 0,
          unit_uuid,
        ]);
      }
    }

    product.stock = qty;
    product.min_stock = this.num(this.getRowValue(row, keyMap, 'stock minimum'), 0);

    await this.productsRepo.save(product);

    } catch (err: any) {
      failed++;
      errors.push({
        row: i,
        error: err?.message || 'Error',
      });
    }
    }

    return {
      success: true,
      total_products: totalProducts,
      total_variants: totalVariants,
      success_rows: sheet.rowCount - failed - 2,
      failed,
      errors,
    };
  }
}