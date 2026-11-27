//==========================================================================
// apps\api\src\productions\products\services\product-import.service.ts
//==========================================================================

import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import * as ExcelJS from 'exceljs';
import { IsNull } from 'typeorm';

import { ProductsRepository } from '../repositories/products.repository';
import { ProductVariantsRepository } from '../repositories/product-variants.repository';

import { ProductEntity } from '../entities/product.entity';
import { ProductVariantEntity } from '../entities/product-variant.entity';
import { ProductUnitConfigurationEntity } from '../../../productions/product-unit-configuration/entities/product-unit-configuration.entity';
import { ProductsService } from './products.service';
import { ProductVariantsService } from './product-variants.service';
import { ShowcaseEntity } from '../../../modules/inventory/showcases/entities/showcase.entity';
import { WarehouseEntity } from '../../../modules/inventory/warehouses/entities/warehouses.entity';
import { StockAlert } from '../../../modules/inventory/stock-alerts/entities/stock-alert.entity';
import { StockMovement } from '../../../modules/inventory/stock-movements/entities/stock-movement.entity';
import { StockImportLog } from '../../../modules/inventory/stock-import-logs/entities/stock-import-log.entity';
import { MovementDirection } from '../../../modules/inventory/inventory/enums/movement-direction.enum';
import { MovementReason } from '../../../modules/inventory/inventory/enums/movement-reason.enum';

type ImportUnit = {
  symbol: string;
  barcode: string | null;
  conversion: number;
  price: number;
  cost_price: number;
  is_base: boolean;
};

type ImportScope = {
  tenant_id: string | null;
  unit_uuid: string | null;
  company_id: string | null;
  user: any;
};

@Injectable()
export class ProductImportService {
  constructor(
    private readonly productsRepo: ProductsRepository,
    private readonly variantsRepo: ProductVariantsRepository,
    private readonly productsService: ProductsService,
    private readonly productVariantsService: ProductVariantsService,
  ) {}

  //==========================================================================
  // CLEAN
  //==========================================================================

  private clean(value: any): string | null {
    if (
      value === null ||
      value === undefined
    ) {
      return null;
    }

    if (
      typeof value === 'object' &&
      value !== null
    ) {
      if (
        value.result !== undefined
      ) {
        value = value.result;
      } else if (
        value.text !== undefined
      ) {
        value = value.text;
      } else if (
        value.richText !== undefined
      ) {
        value = value.richText
          .map(
            (item: any) => item.text,
          )
          .join('');
      }
    }

    const result =
      String(value)
        .replace(/\u00A0/g, ' ')
        .trim();

    return result || null;
  }

  //==========================================================================
  // NUMBER
  //==========================================================================

  private num(
    value: any,
    defaultValue = 0,
  ): number {
    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return defaultValue;
    }

    if (
      typeof value === 'object' &&
      value !== null &&
      value.result !== undefined
    ) {
      value = value.result;
    }

    if (
      typeof value === 'number'
    ) {
      return Number(
        value.toFixed(2),
      );
    }

    let text =
      String(value).trim();

    if (
      text.includes('.') &&
      text.includes(',')
    ) {
      text =
        text
          .replace(/\./g, '')
          .replace(',', '.');
    } else if (
      text.includes(',')
    ) {
      text =
        text.replace(',', '.');
    }

    text =
      text.replace(
        /[^0-9.-]/g,
        '',
      );

    const result =
      Number(text);

    if (
      !Number.isFinite(result)
    ) {
      return defaultValue;
    }

    return Number(
      result.toFixed(2),
    );
  }

  //==========================================================================
  // NORMALIZE
  //==========================================================================

  private normalize(
    value: any,
  ): string {
    return String(value ?? '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  //==========================================================================
  // ROW VALUE
  //==========================================================================

  private getRowValue(
    row: ExcelJS.Row,
    keyMap: Record<string, number>,
    key: string,
  ): any {
    const column =
      keyMap[
        this.normalize(key)
      ];

    if (!column) {
      return null;
    }

    const cell =
      row.getCell(column);

    let value: any =
      cell.value;

    if (
      typeof value === 'object' &&
      value !== null
    ) {
      if (
        value.result !== undefined
      ) {
        return value.result;
      }

      if (
        value.text !== undefined
      ) {
        return value.text;
      }

      if (
        value.richText !== undefined
      ) {
        return value.richText
          .map(
            (item: any) => item.text,
          )
          .join('');
      }
    }

    return value;
  }

  //==========================================================================
  // SCOPE
  //==========================================================================

  private resolveScope(
    user: any,
    unit_uuid?: string,
    tenant_id?: string,
  ): ImportScope {
    if (
      unit_uuid &&
      tenant_id
    ) {
      throw new BadRequestException(
        'unit_uuid dan tenant_id tidak boleh digunakan bersamaan',
      );
    }

    //========================================================================
    // UNIT / COMPANY SCOPE
    //
    // tenant_id = NULL
    // unit_uuid = selected unit
    //========================================================================

    if (unit_uuid) {
      return {
        tenant_id: null,
        unit_uuid,
        company_id:
          user?.company_id ?? null,

        user: {
          ...user,
          tenant_id: null,
          unit_uuid,
          unit_id: unit_uuid,
        },
      };
    }

    //========================================================================
    // TENANT SCOPE
    //
    // tenant_id = selected tenant
    // unit_uuid = NULL
    // company_id = NULL
    //========================================================================

    const resolvedTenantId =
      tenant_id ??
      user?.tenant_id;

    if (!resolvedTenantId) {
      throw new BadRequestException(
        'Scope tenant/unit tidak valid',
      );
    }

    if (
      user?.tenant_id &&
      user.tenant_id !==
        resolvedTenantId
    ) {
      throw new BadRequestException(
        'Tenant tidak valid',
      );
    }

    return {
      tenant_id:
        resolvedTenantId,

      unit_uuid: null,

      company_id: null,

      user: {
        ...user,
        tenant_id:
          resolvedTenantId,
        unit_uuid: null,
        unit_id: null,
      },
    };
  }

  //==========================================================================
  // CACHE KEY
  //==========================================================================

  private cacheKey(
    value: string,
    scope: ImportScope,
  ): string {
    return [
      scope.tenant_id ?? 'NULL',
      scope.unit_uuid ?? 'NULL',
      this.normalize(value),
    ].join('|');
  }

  //==========================================================================
  // HEADER
  //==========================================================================

  private buildHeaderMap(
    sheet: ExcelJS.Worksheet,
  ): Record<string, number> {
    const row1 =
      sheet.getRow(1);

    const row2 =
      sheet.getRow(2);

    const map:
      Record<string, number> = {};

    for (
      let column = 1;
      column <= sheet.columnCount;
      column++
    ) {
      const cell1 =
        row1.getCell(column);

      const cell2 =
        row2.getCell(column);

      let raw1: any =
        cell1.text ||
        cell1.value;

      let raw2: any =
        cell2.text ||
        cell2.value;

      if (
        !raw1 &&
        cell1.master
      ) {
        raw1 =
          cell1.master.text;
      }

      if (
        !raw2 &&
        cell2.master
      ) {
        raw2 =
          cell2.master.text;
      }

      const key1 =
        this.normalize(raw1);

      const key2 =
        this.normalize(raw2);

      const isVariant =
        key2 === 'warna' ||
        key2 === 'ukuran' ||
        key2 === 'dimensi';

      const key =
        isVariant
          ? key2
          : key1;

      if (key) {
        map[key] =
          column;
      }
    }

    return map;
  }

  //==========================================================================
  // UNITS
  //==========================================================================

  private readUnits(
    row: ExcelJS.Row,
    keyMap: Record<string, number>,
  ): ImportUnit[] {
    const units: ImportUnit[] = [];

    const definitions = [
      {
        index: 1,
        base: true,
      },
      {
        index: 2,
        base: false,
      },
      {
        index: 3,
        base: false,
      },
    ];

    for (
      const definition of definitions
    ) {
      const index =
        definition.index;

      const symbol =
        this.clean(
          this.getRowValue(
            row,
            keyMap,
            `satuan ${index}`,
          ),
        );

      if (!symbol) {
        continue;
      }

      let conversion =
        this.num(
          this.getRowValue(
            row,
            keyMap,
            `konversi satuan ${index}`,
          ),
          1,
        );

      if (
        conversion <= 0
      ) {
        conversion = 1;
      }

      units.push({
        symbol,

        barcode:
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              `barcode satuan ${index}`,
            ),
          ),

        conversion,

        cost_price:
          this.num(
            this.getRowValue(
              row,
              keyMap,
              `harga pokok satuan ${index}`,
            ),
          ),

        price:
          this.num(
            this.getRowValue(
              row,
              keyMap,
              `harga jual satuan ${index}`,
            ),
          ),

        is_base:
          definition.base,
      });
    }

    if (!units.length) {
      throw new BadRequestException(
        'Minimal 1 satuan wajib diisi',
      );
    }

    units[0].is_base = true;

    for (
      let index = 1;
      index < units.length;
      index++
    ) {
      units[index].is_base = false;
    }

    return units;
  }

  //==========================================================================
  // RESOLVE CONFIGURATION UNITS
  //==========================================================================

  private async resolveUnitData(
    units: ImportUnit[],
    scope: ImportScope,
  ) {
    const result: {
      source: ImportUnit;
      unit: ProductUnitConfigurationEntity;
    }[] = [];

    const repo =
      this.productsRepo.manager.getRepository(
        ProductUnitConfigurationEntity,
      );

    for (const source of units) {
      const normalizedSymbol =
        this.normalize(source.symbol);

      let configuration:
        ProductUnitConfigurationEntity | null = null;

      //======================================================================
      // FIND EXISTING CONFIGURATION BY SYMBOL
      //======================================================================

      if (scope.unit_uuid) {
        configuration = await repo
          .createQueryBuilder('configuration')
          .where(
            'configuration.unit_uuid = :unitUuid',
            {
              unitUuid: scope.unit_uuid,
            },
          )
          .andWhere(
            'configuration.tenant_id IS NULL',
          )
          .andWhere(
            'LOWER(TRIM(configuration.symbol)) = :symbol',
            {
              symbol: normalizedSymbol,
            },
          )
          .andWhere(
            'configuration.is_active = true',
          )
          .getOne();
      } else if (scope.tenant_id) {
        configuration = await repo
          .createQueryBuilder('configuration')
          .where(
            'configuration.tenant_id = :tenantId',
            {
              tenantId: scope.tenant_id,
            },
          )
          .andWhere(
            'configuration.unit_uuid IS NULL',
          )
          .andWhere(
            'LOWER(TRIM(configuration.symbol)) = :symbol',
            {
              symbol: normalizedSymbol,
            },
          )
          .andWhere(
            'configuration.is_active = true',
          )
          .getOne();
      }

      //======================================================================
      // CREATE CONFIGURATION IF NOT EXISTS
      //
      // Excel Satuan 1/2/3 = SYMBOL
      //
      // Jika belum ada:
      // name   = symbol dari Excel
      // symbol = symbol dari Excel
      //
      // TIDAK membuat master.product_units
      //======================================================================

      if (!configuration) {
        configuration = repo.create({
          name: source.symbol,

          symbol: source.symbol,

          scope:
            scope.unit_uuid
              ? 'unit'
              : 'tenant',

          description: null,

          is_active: true,

          tenant_id:
            scope.tenant_id,

          unit_uuid:
            scope.unit_uuid,

          master_product_unit_id:
            null,
        });

        configuration =
          await repo.save(
            configuration,
          );
      }

      if (!configuration?.id) {
        throw new BadRequestException(
          `Konfigurasi satuan gagal diproses: ${source.symbol}`,
        );
      }

      result.push({
        source,
        unit: configuration,
      });
    }

    return result;
  }
  //==========================================================================
  // WAREHOUSE
  //==========================================================================

  private async resolveWarehouse(
    code: string | null,
    scope: ImportScope,
  ): Promise<WarehouseEntity | null> {
    if (!code) {
      return null;
    }

    const warehouse =
      await this.productsService.findOrCreateWarehouse(
        code,
        scope.user,
        scope.unit_uuid ??
          undefined,
        scope.tenant_id ??
          undefined,
      );

    if (!warehouse) {
      throw new BadRequestException(
        `Gudang "${code}" gagal diproses`,
      );
    }

    if (
      scope.unit_uuid
    ) {
      if (
        warehouse.unit_uuid !==
          scope.unit_uuid ||
        warehouse.tenant_id !==
          null
      ) {
        throw new BadRequestException(
          `Gudang "${code}" bukan bagian dari unit`,
        );
      }
    } else {
      if (
        warehouse.tenant_id !==
          scope.tenant_id ||
        warehouse.unit_uuid !==
          null
      ) {
        throw new BadRequestException(
          `Gudang "${code}" bukan bagian dari tenant`,
        );
      }
    }

    return warehouse;
  }

  //==========================================================================
  // SHOWCASE
  //==========================================================================

private async resolveShowcase(
  code: string | null,
  warehouse: WarehouseEntity | null,
  scope: ImportScope,
) {
  if (!code) {
    return null;
  }

  if (!warehouse) {
    throw new BadRequestException(
      `Kode Showcase "${code}" membutuhkan Kode Gudang`,
    );
  }

  //======================================================================
  // FIND EXISTING SHOWCASE
  //======================================================================

  const rows =
    await this.productsRepo.manager.query(
      `
      SELECT
        s.id,
        s.name,
        s.warehouse_id,
        s.tenant_id,
        s.unit_uuid
      FROM inventory.showcases s
      WHERE LOWER(TRIM(s.name)) =
            LOWER(TRIM($1))
        AND s.warehouse_id = $2
        AND (
          (
            $3::uuid IS NOT NULL
            AND s.tenant_id = $3::uuid
            AND s.unit_uuid IS NULL
          )
          OR
          (
            $4::uuid IS NOT NULL
            AND s.unit_uuid = $4::uuid
            AND s.tenant_id IS NULL
          )
        )
      ORDER BY
        s.sort_order ASC,
        s.created_at ASC
      LIMIT 1
      `,
      [
        code,
        warehouse.id,
        scope.tenant_id,
        scope.unit_uuid,
      ],
    );

  if (rows?.length) {
    return rows[0];
  }

  //======================================================================
  // CREATE NEW SHOWCASE FROM IMPORT
  //======================================================================

  const showcase =
    this.productsRepo.manager.create(
      ShowcaseEntity,
      {
        name: code,

        warehouse_id:
          warehouse.id,

        tenant_id:
          scope.tenant_id,

        unit_uuid:
          scope.unit_uuid,

        description: null,

        is_active: true,

        sort_order: 0,
      },
    );

  return this.productsRepo.manager.save(
    ShowcaseEntity,
    showcase,
  );
}

  //==========================================================================
  // FIND PRODUCT
  //==========================================================================

  private async findProduct(
    name: string,
    scope: ImportScope,
    barcode?: string | null,
  ): Promise<ProductEntity | null> {
    const baseWhere = scope.unit_uuid
      ? {
          tenant_id: IsNull(),
          unit_uuid: scope.unit_uuid,
        }
      : {
          tenant_id: scope.tenant_id!,
          unit_uuid: IsNull(),
        };

    const cleanBarcode = barcode?.trim() || null;

    // Barcode tersedia:
    // cari berdasarkan NAMA + BARCODE.
    if (cleanBarcode) {
      return this.productsRepo.findOne({
        where: {
          ...baseWhere,
          name,
          barcode: cleanBarcode,
        },
      });
    }

    // Tidak ada barcode:
    // gunakan nama.
    return this.productsRepo.findOne({
      where: {
        ...baseWhere,
        name,
      },
    });
  }

  //==========================================================================
  // CREATE PRODUCT
  //==========================================================================

  private async createProduct(
    data: {
      name: string;
      sku: string | null;
      barcode: string | null;
      categoryId: string;
      typeId: string;
      brandId: string | null;
      supplierUuid: string | null;
      baseUnitId: string;
      showcaseId: string | null;
      priceMode: 'SINGLE' | 'VARIANT';
      price: number;
      costPrice: number;
      stock: number;
      minStock: number;
      weight?: number | null;
      units: any[];
      warehouseId: string | null;
    },
    scope: ImportScope,
  ): Promise<ProductEntity> {
    const dto: any = {
      tenant_id: scope.tenant_id ?? undefined,
      unit_uuid: scope.unit_uuid ?? undefined,
      product_type_id: data.typeId,
      product_category_id: data.categoryId,
      brand_id: data.brandId ?? undefined,
      supplier_uuid: data.supplierUuid ?? undefined,
      base_unit_id: data.baseUnitId,
      barcode: data.barcode ?? undefined,
      showcase_id: data.showcaseId ?? undefined,
      sku: data.sku ?? undefined,
      name: data.name,
      price_mode: data.priceMode,
      price: data.price,
      cost_price: data.costPrice,
      stock: data.stock,
      min_stock: data.minStock,
      weight: data.weight ?? undefined,
      is_active: true,
      is_published: false,
      units: data.units,
      warehouse_id: data.warehouseId ?? undefined,
      opening_stock: data.stock,
    };

    const result =
      await this.productsService.create(
        dto,
        scope.user,
      );

    const product =
      result?.data ??
      result;

    if (!product?.id) {
      throw new BadRequestException(
        `Produk "${data.name}" gagal dibuat`,
      );
    }

    product.tenant_id =
      scope.tenant_id;

    product.unit_uuid =
      scope.unit_uuid;

    return this.productsRepo.save(
      product,
    );
  }

  //==========================================================================
  // UPDATE PRODUCT
  //==========================================================================

  private async updateProduct(
    product: ProductEntity,
    data: {
      typeId: string;
      categoryId: string;
      barcode: string | null;
      brandId: string | null;
      supplierUuid: string | null;
      baseUnitId: string;
      showcaseId: string | null;
      priceMode: 'SINGLE' | 'VARIANT';
      price: number;
      costPrice: number;
      stock: number;
      minStock: number;
      weight?: number | null;
    },
    scope: ImportScope,
  ): Promise<ProductEntity> {
    product.product_type_id =
      data.typeId;

    product.product_category_id =
      data.categoryId;

    product.brand_id =
      data.brandId;
    product.barcode =
      data.barcode?.trim() || null;
    product.supplier_uuid =
      data.supplierUuid;

    product.base_unit_id =
      data.baseUnitId;

    product.showcase_id =
      data.showcaseId;

    product.price_mode =
      data.priceMode;

    product.price =
      data.price;

    product.cost_price =
      data.costPrice;
    // Stock existing tidak boleh diubah melalui import.
    // Validasi stock dilakukan melalui inventory.inventory_stocks.

    product.min_stock =
      data.minStock;

    if (data.weight !== undefined) {
      product.weight = data.weight;
    }

    product.tenant_id =
      scope.tenant_id;

    product.unit_uuid =
      scope.unit_uuid;

    return this.productsRepo.save(
      product,
    );
  }

  //==========================================================================
  // SYNC SIMPLE PRODUCT UNITS
  //==========================================================================

  private async syncSimpleUnits(
    product: ProductEntity,
    resolvedUnits: {
      source: ImportUnit;
      unit: any;
    }[],
    scope: ImportScope,
  ) {
    await this.productsRepo.manager.query(
      `
      DELETE FROM inventory.product_unit_prices
      WHERE product_id = $1
        AND variant_id IS NULL
      `,
      [
        product.id,
      ],
    );

    for (
      const item of resolvedUnits
    ) {
      const source =
        item.source;

      const unit =
        item.unit;

      await this.productsRepo.manager.query(
        `
        INSERT INTO inventory.product_unit_prices
        (
          product_id,
          variant_id,
          unit_id,
          price,
          cost_price,
          barcode,
          is_default,
          is_active,
          tenant_id,
          unit_uuid
        )
        VALUES
        (
          $1,
          NULL,
          $2,
          $3,
          $4,
          $5,
          $6,
          true,
          $7,
          $8
        )
        ON CONFLICT
        (
          product_id,
          variant_id,
          unit_id
        )
        DO UPDATE SET
          price =
            EXCLUDED.price,
          cost_price =
            EXCLUDED.cost_price,
          barcode =
            EXCLUDED.barcode,
          is_default =
            EXCLUDED.is_default,
          is_active =
            true,
          tenant_id =
            EXCLUDED.tenant_id,
          unit_uuid =
            EXCLUDED.unit_uuid,
          updated_at =
            NOW()
        `,
        [
          product.id,
          unit.id,
          source.price,
          source.cost_price,
          source.is_base
            ? null
            : source.barcode,
          source.is_base,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );
    }

    await this.productsRepo.manager.query(
      `
      DELETE FROM inventory.product_unit_conversions
      WHERE product_id = $1
      `,
      [
        product.id,
      ],
    );

    const base =
      resolvedUnits[0];

    for (
      let index = 1;
      index < resolvedUnits.length;
      index++
    ) {
      const item =
        resolvedUnits[index];

      await this.productsRepo.manager.query(
        `
        INSERT INTO inventory.product_unit_conversions
        (
          product_id,
          from_unit_id,
          to_unit_id,
          multiplier,
          tenant_id,
          unit_uuid,
          is_active,
          created_at,
          updated_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          true,
          NOW(),
          NOW()
        )
        ON CONFLICT
        (
          product_id,
          from_unit_id,
          to_unit_id
        )
        DO UPDATE SET
          multiplier =
            EXCLUDED.multiplier,
          tenant_id =
            EXCLUDED.tenant_id,
          unit_uuid =
            EXCLUDED.unit_uuid,
          is_active =
            true,
          updated_at =
            NOW()
        `,
        [
          product.id,
          base.unit.id,
          item.unit.id,
          item.source.conversion,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );
    }
  }

  //==========================================================================
  // SAVE SIMPLE STOCK
  //==========================================================================

  private async saveSimpleStock(
    product: ProductEntity,
    warehouse: WarehouseEntity | null,
    quantity: number,
    scope: ImportScope,
  ) {
    if (!warehouse) {
      return;
    }

    const manager =
      this.productsRepo.manager;

    const newStock =
      Number(quantity ?? 0);

    const rows =
      await manager.query(
        `
        SELECT
          id,
          qty_on_hand,
          qty_reserved
        FROM inventory.inventory_stocks
        WHERE product_id = $1
          AND variant_id IS NULL
          AND warehouse_id = $2
          AND (
            (
              $3::uuid IS NOT NULL
              AND tenant_id = $3::uuid
              AND unit_uuid IS NULL
            )
            OR
            (
              $4::uuid IS NOT NULL
              AND unit_uuid = $4::uuid
              AND tenant_id IS NULL
            )
          )
        ORDER BY created_at ASC
        LIMIT 1
        `,
        [
          product.id,
          warehouse.id,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    const existingStock =
      rows?.[0] ?? null;

    const oldStock =
      Number(
        existingStock?.qty_on_hand ?? 0,
      );

      //======================================================================
      // VALIDASI / INSERT STOCK
      //
      // Existing stock:
      //   sama     → boleh, tidak melakukan perubahan
      //   berbeda  → ditolak
      //
      // Stock baru:
      //   dianggap sebagai opening stock.
      //======================================================================

      if (existingStock?.id) {
        if (newStock !== oldStock) {
          throw new BadRequestException(
            'Stock produk tidak dapat diubah melalui import. Gunakan modul Inventory untuk perubahan stock.',
          );
        }

        // Stock sama → tidak melakukan UPDATE stock.
      } else {
      await manager.query(
        `
        INSERT INTO inventory.inventory_stocks
        (
          product_id,
          variant_id,
          warehouse_id,
          unit_uuid,
          qty_on_hand,
          qty_reserved,
          qty_available,
          created_at,
          updated_at,
          tenant_id,
          last_movement_at
        )
        VALUES
        (
          $1,
          NULL,
          $2,
          $3::uuid,
          $4::numeric,
          0,
          $4::numeric,
          NOW(),
          NOW(),
          $5::uuid,
          CASE
            WHEN $4::numeric <> 0
              THEN NOW()
            ELSE NULL
          END
        )
        `,
        [
          product.id,
          warehouse.id,
          scope.unit_uuid,
          newStock,
          scope.tenant_id,
        ],
      );
    }

    //======================================================================
    // STOCK MOVEMENT
    //======================================================================

    if (newStock !== oldStock) {
      const difference =
        newStock - oldStock;

      const movementRepo =
        manager.getRepository(
          StockMovement,
        );

      const movement =
        movementRepo.create({
          product_id:
            product.id,

          variant_id:
            null,

          warehouse_id:
            warehouse.id,

          tenant_id:
            scope.tenant_id,

          unit_uuid:
            scope.unit_uuid,

          movement_type:
            difference > 0
              ? 'IN'
              : 'OUT',

          quantity:
            Math.abs(difference),

          movement_direction:
            difference > 0
              ? MovementDirection.IN
              : MovementDirection.OUT,

          movement_reason:
            oldStock === 0
              ? MovementReason.OPENING_STOCK
              : MovementReason.ADJUSTMENT,

          qty_before:
            oldStock,

          qty_after:
            newStock,

          source:
            oldStock === 0
              ? 'IMPORT_OPENING_STOCK'
              : 'IMPORT_STOCK_UPDATE',

          reference_id:
            product.id,

          reference_type:
            'PRODUCT',

          movement_date:
            new Date(),
        });

      await movementRepo.save(
        movement,
      );
    }

    //======================================================================
    // STOCK ALERT
    //======================================================================

    const alertRepo =
      manager.getRepository(
        StockAlert,
      );

    const minQty =
      Number(
        product.min_stock ?? 0,
      );

    const existingAlert =
      await alertRepo
        .createQueryBuilder('alert')
        .where(
          'alert.product_id = :productId',
          {
            productId:
              product.id,
          },
        )
        .andWhere(
          'alert.variant_id IS NULL',
        )
        .andWhere(
          'alert.warehouse_id = :warehouseId',
          {
            warehouseId:
              warehouse.id,
          },
        )
        .andWhere(
          scope.tenant_id
            ? 'alert.tenant_id = :tenantId AND alert.unit_uuid IS NULL'
            : 'alert.unit_uuid = :unitUuid AND alert.tenant_id IS NULL',
          scope.tenant_id
            ? {
                tenantId:
                  scope.tenant_id,
              }
            : {
                unitUuid:
                  scope.unit_uuid,
              },
        )
        .getOne();

    if (existingAlert) {
      existingAlert.min_qty =
        minQty;

      await alertRepo.save(
        existingAlert,
      );
    } else {
      const alert =
        alertRepo.create({
          tenant_id:
            scope.tenant_id ??
            undefined,

          unit_uuid:
            scope.unit_uuid ??
            undefined,

          product_id:
            product.id,

          variant_id:
            null,

          warehouse_id:
            warehouse.id,

          min_qty:
            minQty,
        });

      await alertRepo.save(
        alert,
      );
    }
  }

  //==========================================================================
  // IMPORT
  //==========================================================================

  async import(
    file: Express.Multer.File,
    user: any,
    unit_uuid?: string,
    tenant_id?: string,
  ) {
    if (!file) {
      throw new BadRequestException(
        'File tidak ada',
      );
    }

    const scope =
      this.resolveScope(
        user,
        unit_uuid,
        tenant_id,
      );

    const workbook =
      new ExcelJS.Workbook();

    await workbook.xlsx.load(
      file.buffer as any,
    );

    const sheet =
      workbook.worksheets[0];

    if (!sheet) {
      throw new BadRequestException(
        'Sheet tidak ditemukan',
      );
    }

    if (
      sheet.rowCount < 3
    ) {
      throw new BadRequestException(
        'Template tidak memiliki data',
      );
    }

    const keyMap =
      this.buildHeaderMap(
        sheet,
      );

    if (
      !Object.keys(keyMap).length
    ) {
      throw new BadRequestException(
        'Header tidak terbaca',
      );
    }

    let totalProducts = 0;
    let totalVariants = 0;
    let failed = 0;

    const errors: any[] = [];

    const productMap =
      new Map<
        string,
        ProductEntity
      >();

    const categoryMap =
      new Map<
        string,
        any
      >();

    const typeMap =
      new Map<
        string,
        any
      >();

    const brandMap =
      new Map<
        string,
        any
      >();

    for (
      let rowNumber = 3;
      rowNumber <= sheet.rowCount;
      rowNumber++
    ) {
      const row =
        sheet.getRow(
          rowNumber,
        );

      //======================================================================
      // SKIP EMPTY ROW
      //======================================================================

      let hasData =
        false;

      for (
        let column = 1;
        column <= sheet.columnCount;
        column++
      ) {
        if (
          this.clean(
            row.getCell(
              column,
            ).value,
          )
        ) {
          hasData = true;
          break;
        }
      }

      if (!hasData) {
        continue;
      }

      try {
        //====================================================================
        // BASIC
        //====================================================================

        const name =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'nama produk',
            ),
          );

        if (!name) {
          throw new Error(
            'Nama produk wajib diisi',
          );
        }

        const sku =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'sku',
            ),
          );

        const barcode =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'barcode',
            ),
          );

        const warna =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'warna',
            ),
          );

        const ukuran =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'ukuran',
            ),
          );

        const dimensi =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'dimensi',
            ),
          );

        const variantAttributes = [
          warna,
          ukuran,
          dimensi,
        ].filter(Boolean);

        if (
          variantAttributes.length >
          1
        ) {
          throw new Error(
            'Hanya boleh memilih satu jenis varian: warna, ukuran, atau dimensi',
          );
        }

        const isVariant =
          variantAttributes.length === 1;

        //====================================================================
        // CATEGORY
        //====================================================================

        const categoryName =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'kategori produk',
            ),
          );

        if (!categoryName) {
          throw new Error(
            'Kategori Produk wajib diisi',
          );
        }

        const categoryKey =
          this.cacheKey(
            categoryName,
            scope,
          );

        let category =
          categoryMap.get(
            categoryKey,
          );

        if (!category) {
          category =
            await this.productsService.findOrCreateCategory(
              categoryName,
              scope.user,
              scope.unit_uuid ??
                undefined,
              scope.tenant_id ??
                undefined,
            );

          if (!category?.id) {
            throw new Error(
              `Kategori gagal diproses: ${categoryName}`,
            );
          }

          categoryMap.set(
            categoryKey,
            category,
          );
        }

        //====================================================================
        // TYPE
        //====================================================================

        const typeName =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'jenis produk',
            ),
          );

        if (!typeName) {
          throw new Error(
            'Jenis Produk wajib diisi',
          );
        }

        const typeKey =
          [
            category.id,
            scope.tenant_id ??
              'NULL',
            scope.unit_uuid ??
              'NULL',
            this.normalize(
              typeName,
            ),
          ].join('|');

        let type =
          typeMap.get(
            typeKey,
          );

        if (!type) {
          type =
            await this.productsService.findOrCreateType(
              typeName,
              category.id,
              scope.user,
              scope.unit_uuid ??
                undefined,
              scope.tenant_id ??
                undefined,
            );

          if (!type?.id) {
            throw new Error(
              `Jenis Produk gagal diproses: ${typeName}`,
            );
          }

          typeMap.set(
            typeKey,
            type,
          );
        }

        //====================================================================
        // BRAND
        //====================================================================

        const brandName =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'merek',
            ),
          );

        let brand:
          any | null =
            null;

        if (brandName) {
          const brandKey =
            this.cacheKey(
              brandName,
              scope,
            );

          brand =
            brandMap.get(
              brandKey,
            );

          if (!brand) {
            brand =
              await this.productsService.findOrCreateBrand(
                brandName,
                scope.user,
                scope.unit_uuid ??
                  undefined,
              );

            if (!brand?.id) {
              throw new Error(
                `Merek gagal diproses: ${brandName}`,
              );
            }

            brandMap.set(
              brandKey,
              brand,
            );
          }
        }

        //====================================================================
        // SUPPLIER
        //====================================================================

        const supplierValue =
          this.clean(
            this.getRowValue(
              row,
              keyMap,
              'kode supplier',
            ),
          );

        let supplier:
          any | null =
            null;

        if (supplierValue) {
          /*
           * Signature ProductsService:
           *
           * findOrCreateSupplier(
           *   name,
           *   user,
           * )
           *
           * Jangan meneruskan unit_uuid / tenant_id
           * sebagai argumen tambahan.
           */
          supplier =
            await this.productsService.findOrCreateSupplier(
              supplierValue,
              scope.user,
            );

          if (!supplier?.supplier_uuid) {
            throw new Error(
              `Supplier gagal diproses: ${supplierValue}`,
            );
          }

          //==================================================================
          // SUPPLIER OWNERSHIP SAFETY CHECK
          //==================================================================

          if (
            scope.unit_uuid
          ) {
            if (
              supplier.company_id !==
                scope.company_id ||
              supplier.tenant_id !==
                null
            ) {
              throw new Error(
                `Supplier "${supplierValue}" memiliki scope yang tidak sesuai dengan unit`,
              );
            }
          } else {
            if (
              supplier.tenant_id !==
                scope.tenant_id ||
              supplier.company_id !==
                null
            ) {
              throw new Error(
                `Supplier "${supplierValue}" memiliki scope yang tidak sesuai dengan tenant`,
              );
            }
          }
        }

        //====================================================================
        // UNITS
        //====================================================================

        const units = this.readUnits(row, keyMap);
        const resolvedUnits = await this.resolveUnitData(units, scope);
        const baseUnit = resolvedUnits[0].unit;
        const baseUnitBarcode = resolvedUnits[0].source.barcode ?? null;          
        //====================================================================
        // WAREHOUSE
        //====================================================================
        const warehouseCode = this.clean(this.getRowValue(row, keyMap, 'kode gudang'));
        const warehouse = await this.resolveWarehouse(warehouseCode, scope);

        //====================================================================
        // SHOWCASE
        //====================================================================
        const showcaseCode = this.clean(this.getRowValue(row, keyMap, 'kode showcase'));
        const showcase = await this.resolveShowcase(showcaseCode, warehouse, scope);

        //====================================================================
        // STOCK
        //====================================================================

        const openingStock =
          this.num(
            this.getRowValue(
              row,
              keyMap,
              'stock awal satuan dasar',
            ) ??
              this.getRowValue(
                row,
                keyMap,
                'stock',
              ),
            0,
          );

        const minStock =
          this.num(
            this.getRowValue(
              row,
              keyMap,
              'stock minimum',
            ),
            0,
          );

        const weightValue =
          this.getRowValue(
            row,
            keyMap,
            'berat per satuan dasar (kg)',
          ) ??
          this.getRowValue(
            row,
            keyMap,
            'berat per satuan dasar',
          ) ??
          this.getRowValue(
            row,
            keyMap,
            'berat (kg)',
          );
        const weight = weightValue == null || weightValue === ''
          ? undefined
          : this.num(weightValue, Number.NaN);
        if (weight !== undefined && (!Number.isFinite(weight) || weight < 0)) {
          throw new Error('Berat per satuan dasar harus berupa angka kg yang valid dan tidak boleh negatif');
        }

        //====================================================================
        // PRODUCT
        //====================================================================

        const cleanBarcode =
          barcode?.trim() || null;

        const productKey =
          [
            scope.tenant_id ?? 'NULL',
            scope.unit_uuid ?? 'NULL',
            this.normalize(name),
            cleanBarcode || 'NO_BARCODE',
          ].join('|');

          if (cleanBarcode) {
            const productByBarcode =
              await this.productsRepo.findOne({
                where: {
                  ...(
                    scope.unit_uuid
                      ? {
                          tenant_id: IsNull(),
                          unit_uuid: scope.unit_uuid,
                        }
                      : {
                          tenant_id: scope.tenant_id!,
                          unit_uuid: IsNull(),
                        }
                  ),
                  barcode: cleanBarcode,
                },
              });

            if (
              productByBarcode &&
              this.normalize(productByBarcode.name) !==
                this.normalize(name)
            ) {
              throw new BadRequestException(
                `Barcode "${cleanBarcode}" sudah digunakan oleh produk "${productByBarcode.name}"`,
              );
            }
          }          
        let product: ProductEntity | null =
          productMap.get(productKey) ?? null;

        let productCreated = false;  
        if (!product) {
          product =
            await this.findProduct(
              name,
              scope,
              barcode,
            );
        }

        //====================================================================
        // CREATE PRODUCT
        //====================================================================

        if (!product) {
          if (isVariant) {
            product =
              await this.createProduct(
                {
                  name,
                  sku,
                  barcode,
                  categoryId: category.id,
                  typeId: type.id,
                  brandId: brand?.id ?? null,
                  supplierUuid: supplier?.supplier_uuid ?? null,
                  baseUnitId: baseUnit.id,
                  showcaseId: showcase?.id ?? null,
                  priceMode: 'VARIANT',
                  price: 0,
                  costPrice: 0,
                  stock: 0,
                  minStock,
                  weight,
                  units:
                    resolvedUnits.map(
                      item => ({
                        unit_id:
                          item.unit.id,

                        price:
                          item.source.price,

                        cost_price:
                          item.source.cost_price,

                        barcode:
                          item.source.barcode ??
                          undefined,

                        conversion:
                          item.source.conversion,

                        is_base:
                          item.source.is_base,
                      }),
                    ),

                  warehouseId:
                    null,
                },
                scope,
              );
          } else {
            product =
              await this.createProduct(
                {
                  name,
                  sku,
                  barcode: baseUnitBarcode,
                  categoryId: category.id,
                  typeId: type.id,
                  brandId:
                    brand?.id ??
                    null,

                  supplierUuid: supplier?.supplier_uuid ?? null,
                  baseUnitId: baseUnit.id,
                  showcaseId: showcase?.id ?? null,
                  priceMode: 'SINGLE',
                  price: resolvedUnits[0] .source .price,
                  costPrice: resolvedUnits[0] .source .cost_price,
                  stock: openingStock,
                  minStock, 
                  weight,
                  units:
                    resolvedUnits.map(
                      item => ({
                        unit_id:
                          item.unit.id,

                        price:
                          item.source.price,

                        cost_price:
                          item.source.cost_price,

                        barcode:
                          item.source.barcode ??
                          undefined,

                        conversion:
                          item.source.conversion,

                        is_base:
                          item.source.is_base,
                      }),
                    ),

                  warehouseId:
                    warehouse?.id ??
                    null,
                },
                scope,
              );
          }

          totalProducts++;
          productCreated = true;
        }

        //====================================================================
        // UPDATE EXISTING PRODUCT
        //====================================================================

        else {
          if (
            product.tenant_id !==
              scope.tenant_id ||
            product.unit_uuid !==
              scope.unit_uuid
          ) {
            throw new BadRequestException(
              `Produk "${name}" berada pada scope yang berbeda`,
            );
          }

          product =
            await this.updateProduct(
              product,
              {
                typeId: type.id,
                categoryId: category.id,
                brandId: brand?.id ?? null,
                barcode: baseUnitBarcode?.trim() || null,
                supplierUuid: supplier?.supplier_uuid ?? null,
                baseUnitId: baseUnit.id,
                showcaseId: showcase?.id ?? null,
                priceMode: isVariant ? 'VARIANT' : 'SINGLE', 
                price: isVariant ? 0 : resolvedUnits[0] .source .price,
                costPrice: isVariant ? 0 : resolvedUnits[0] .source .cost_price,
                stock: isVariant ? Number(product.stock ?? 0,) : openingStock,
                minStock,
                weight,
              },
              scope,
            );
        }

        productMap.set(
          productKey,
          product,
        );

        //====================================================================
        // VARIANT
        //====================================================================

        if (isVariant) {
          const variantName =
            [
              name,
              warna,
              ukuran,
              dimensi,
            ]
              .filter(Boolean)
              .join(' - ');

          const variantSku =
            [
              sku,
              warna,
              ukuran,
              dimensi,
            ]
              .filter(Boolean)
              .join('-') ||
            null;

          const variantUnits =
            resolvedUnits.map(
              item => ({
                unit_id: item.unit.id,
                conversion: item.source.conversion,
                barcode: item.source.barcode ?? undefined,
                cost_price: item.source.cost_price,
                price: item.source.price,
                is_base: item.source.is_base,
              }),
            );

          let variant:
            ProductVariantEntity | null =
            await this.variantsRepo.findOne({
              where: {
                product_id:
                  product.id,

                name:
                  variantName,
              },
            });

          //==================================================================
          // CREATE VARIANT
          //==================================================================

          if (!variant) {
            const result =
              await this.productVariantsService.createVariant(
                product.id,
                {
                  name: variantName,
                  sku: variantSku ?? undefined,
                  barcode: resolvedUnits[0] .source .barcode ?? undefined,
                  base_unit_id: baseUnit.id,
                  price: resolvedUnits[0] .source .price,
                  cost_price: resolvedUnits[0] .source .cost_price,
                  stock: openingStock,
                  min_stock: minStock,
                  units: variantUnits,
                  warehouse_id: warehouse?.id ?? undefined,
                  showcase_id: showcase?.id ?? undefined,
                  variant_kind: 'STANDARD',
                  attributes: {warna: warna ?? null,
                    ukuran: ukuran ?? null,
                    dimensi: dimensi ?? null,
                  },
                  is_active: true,
                } as any,
                scope.user,
                scope.unit_uuid ??
                  undefined,
              );

            variant =
              result?.data ??
              result;
          }

          //==================================================================
          // UPDATE VARIANT
          //==================================================================

          else {
            if (
              variant.tenant_id !==
                product.tenant_id ||
              variant.unit_uuid !==
                product.unit_uuid
            ) {
              throw new BadRequestException(
                `Variant "${variantName}" memiliki scope yang berbeda dengan product`,
              );
            }

            const result =
              await this.productVariantsService.updateVariant(
                product.id,
                variant.id,
                {
                  name:
                    variantName,

                  sku:
                    variantSku ??
                    variant.sku ??
                    undefined,

                  barcode:
                    resolvedUnits[0]
                      .source
                      .barcode ??
                    variant.barcode ??
                    undefined,

                  base_unit_id:
                    baseUnit.id,

                  price:
                    resolvedUnits[0]
                      .source
                      .price,

                  cost_price:
                    resolvedUnits[0]
                      .source
                      .cost_price,

                  stock:
                    openingStock,

                  min_stock:
                    minStock,

                  units:
                    variantUnits,

                  warehouse_id:
                    warehouse?.id ??
                    undefined,

                  showcase_id:
                    showcase?.id ??
                    undefined,

                  attributes: {
                    warna:
                      warna ??
                      null,

                    ukuran:
                      ukuran ??
                      null,

                    dimensi:
                      dimensi ??
                      null,
                  },

                  is_active:
                    true,
                } as any,
                scope.user,
                scope.unit_uuid ??
                  undefined,
              );

            variant =
              result?.data ??
              result;
          }

          if (!variant?.id) {
            throw new Error(
              `Variant gagal diproses: ${variantName}`,
            );
          }

          totalVariants++;
        }

        //====================================================================
        // SIMPLE PRODUCT
        //====================================================================

        else {
          await this.syncSimpleUnits(
            product,
            resolvedUnits,
            scope,
          );

          if (!productCreated) {
            await this.saveSimpleStock(
              product,
              warehouse,
              openingStock,
              scope,
            );
          }
          product.barcode =
            baseUnitBarcode?.trim() || null;
            
          product.price =
            resolvedUnits[0]
              .source
              .price;

          product.cost_price =
            resolvedUnits[0]
              .source
              .cost_price;

          // Stock existing tetap mengikuti inventory.inventory_stocks.
          // Stock baru sudah ditangani saat CREATE PRODUCT.

          product.min_stock =
            minStock;

          product.showcase_id =
            showcase?.id ??
            null;

          product.tenant_id =
            scope.tenant_id;

          product.unit_uuid =
            scope.unit_uuid;

          await this.productsRepo.save(
            product,
          );
        }

        //====================================================================
        // FINAL PRODUCT SCOPE
        //====================================================================

        product.tenant_id =
          scope.tenant_id;

        product.unit_uuid =
          scope.unit_uuid;
        product.barcode =
          isVariant
            ? barcode?.trim() || null
            : baseUnitBarcode?.trim() || null;

        product.min_stock =
          minStock;

        product.showcase_id =
          showcase?.id ??
          null;

        await this.productsRepo.save(
          product,
        );
      } catch (error: any) {
        failed++;

        errors.push({
          row:
            rowNumber,

          error:
            error?.message ??
            'Gagal import data',
        });
      }
    }

    //==========================================================================
    // RESULT
    //==========================================================================

    const dataRows =
      Math.max(
        0,
        sheet.rowCount - 2,
      );
      
    const warehouseRows =
      await this.productsRepo.manager.query(
        `
        SELECT id
        FROM inventory.inventory_warehouses
        WHERE is_active = true
          AND (
            (
              $1::uuid IS NOT NULL
              AND tenant_id = $1::uuid
              AND unit_uuid IS NULL
            )
            OR
            (
              $2::uuid IS NOT NULL
              AND unit_uuid = $2::uuid
              AND tenant_id IS NULL
            )
          )
        ORDER BY created_at ASC
        LIMIT 1
        `,
        [
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    const firstWarehouse =
      warehouseRows?.[0] ?? null;

    if (firstWarehouse) {
      const importLog =
        this.productsRepo.manager
          .getRepository(StockImportLog)
          .create({
            tenant_id:
              scope.tenant_id,

            unit_uuid:
              scope.unit_uuid,

            warehouse_id:
              firstWarehouse.id,

            file_name:
              file.originalname ?? null,

            total_rows:
              dataRows,

            success_rows:
              Math.max(
                0,
                dataRows - failed,
              ),

            failed_rows:
              failed,

            imported_by:
              user?.id ?? null,
          });

      await this.productsRepo.manager
        .getRepository(StockImportLog)
        .save(importLog);
    }
    return {
      success:
        failed === 0,

      total_products:
        totalProducts,

      total_variants:
        totalVariants,

      success_rows:
        Math.max(
          0,
          dataRows - failed,
        ),

      failed,

      errors,
    };
  }
}
