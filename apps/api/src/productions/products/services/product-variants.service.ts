//============================================================================
// apps\api\src\productions\products\services\product-variants.service.ts
//============================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
} from 'typeorm';

import { StockAlert } from '../../../modules/inventory/stock-alerts/entities/stock-alert.entity';
import { StockMovement } from '../../../modules/inventory/stock-movements/entities/stock-movement.entity';
import { MovementDirection } from '../../../modules/inventory/inventory/enums/movement-direction.enum';
import { MovementReason } from '../../../modules/inventory/inventory/enums/movement-reason.enum';

import { ProductsRepository } from '../repositories/products.repository';
import { ProductVariantsRepository } from '../repositories/product-variants.repository';
import { ProductVariantEntity } from '../entities/product-variant.entity';

import { CreateVariantDto } from '../dto/product-variants/create-variant.dto';
import { UpdateVariantDto } from '../dto/product-variants/update-variant.dto';

import {
  BulkUpsertVariantDto,
  BulkVariantUnitDto,
} from '../dto/product-variants/bulk-upsert-variant.dto';

type VariantUnitResponse = {
  unit_id: string;
  name: string;
  symbol?: string;
  conversion?: number;
  price: number;
  cost_price: number;
  barcode?: string;
  is_base: boolean;
};

type VariantResponse = ProductVariantEntity & {
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  warehouse_id?: string | null;
  showcase_id?: string | null;
  showcase?: {
    id: string;
    name: string;
    warehouse_id: string;
  } | null;  
  base_unit_id?: string | null;
  units: VariantUnitResponse[];
};

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductsRepository)
    private readonly productsRepo: ProductsRepository,

    @InjectRepository(ProductVariantsRepository)
    private readonly variantsRepo: ProductVariantsRepository,

    private readonly dataSource: DataSource,
  ) {}

  //==========================================================================
  // SCOPE
  //==========================================================================

  /**
   * Scope produk:
   *
   * COMPANY PRODUCT
   *   tenant_id = NULL
   *   unit_uuid != NULL
   *
   * TENANT PRODUCT
   *   tenant_id != NULL
   *   unit_uuid = NULL
   *
   * Catatan:
   * unit_uuid di sini adalah SCOPE company.
   * BUKAN base_unit_id.
   */
  private resolveScope(
    user?: any,
    unit_uuid?: string | null,
  ) {
    const scopeUnitUuid =
      unit_uuid ??
      user?.unit_uuid ??
      user?.unit_id ??
      null;

    const tenantId =
      user?.tenant_id ??
      null;

    if (scopeUnitUuid) {
      return {
        tenant_id: null,
        unit_uuid: scopeUnitUuid,
      };
    }

    if (tenantId) {
      return {
        tenant_id: tenantId,
        unit_uuid: null,
      };
    }

    throw new BadRequestException(
      'Scope product tidak valid',
    );
  }

  //==========================================================================
  // PRODUCT
  //==========================================================================

  private async getProduct(
    productId: string,
    user?: any,
    unit_uuid?: string | null,
    manager?: EntityManager,
  ) {
    const scope =
      this.resolveScope(
        user,
        unit_uuid,
      );

    const repo =
      manager
        ? manager.getRepository(
            this.productsRepo.target,
          )
        : this.productsRepo;

    const product =
      await repo.findOne({
        where: {
          id: productId,
          tenant_id: scope.tenant_id,
          unit_uuid: scope.unit_uuid,
        },
      });

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    return product;
  }

  //==========================================================================
  // UNIT
  //==========================================================================

  private async validateUnit(
    unitId: string,
    manager: EntityManager,
  ) {
    if (!unitId) {
      throw new BadRequestException(
        'Unit wajib diisi',
      );
    }

    const rows =
      await manager.query(
        `
        SELECT
          id,
          name,
          symbol
        FROM inventory.product_units_configuration
        WHERE id = $1
          AND is_active = true
        LIMIT 1
        `,
        [unitId],
      );

    if (!rows?.length) {
      throw new BadRequestException(
        `Unit ${unitId} tidak valid`,
      );
    }

    return rows[0];
  }


  //==========================================================================
  // WAREHOUSE
  //==========================================================================

  private async validateWarehouse(
    warehouseId: string | null | undefined,
    product: any,
    manager: EntityManager,
  ) {
    if (!warehouseId) {
      throw new BadRequestException(
        'Gudang wajib dipilih',
      );
    }

    const rows =
      await manager.query(
        `
        SELECT
          id,
          name,
          tenant_id,
          unit_uuid,
          is_active
        FROM inventory.inventory_warehouses
        WHERE id = $1
          AND is_active = true
          AND (
            (
              $2::uuid IS NOT NULL
              AND unit_uuid = $2
              AND tenant_id IS NULL
            )
            OR
            (
              $3::uuid IS NOT NULL
              AND tenant_id = $3
              AND unit_uuid IS NULL
            )
          )
        LIMIT 1
        `,
        [
          warehouseId,
          product.unit_uuid ?? null,
          product.tenant_id ?? null,
        ],
      );

    if (!rows?.length) {
      throw new BadRequestException(
        'Gudang tidak valid atau bukan bagian dari scope product',
      );
    }

    return rows[0];
  }


  //==========================================================================
  // SHOWCASE
  //==========================================================================

  private async validateShowcase(
    showcaseId: string | null | undefined,
    warehouseId: string | null | undefined,
    product: any,
    manager: EntityManager,
  ) {
    if (!showcaseId) {
      return null;
    }

    if (!warehouseId) {
      throw new BadRequestException(
        'Gudang wajib dipilih sebelum showcase',
      );
    }

    const rows =
      await manager.query(
        `
        SELECT
          s.id,
          s.name,
          s.warehouse_id
        FROM inventory.showcases s
        INNER JOIN inventory.inventory_warehouses w
          ON w.id = s.warehouse_id
        WHERE s.id = $1
          AND s.warehouse_id = $2
          AND w.is_active = true
          AND (
            (
              $3::uuid IS NOT NULL
              AND w.unit_uuid = $3
              AND w.tenant_id IS NULL
            )
            OR
            (
              $4::uuid IS NOT NULL
              AND w.tenant_id = $4
              AND w.unit_uuid IS NULL
            )
          )
        LIMIT 1
        `,
        [
          showcaseId,
          warehouseId,
          product.unit_uuid ?? null,
          product.tenant_id ?? null,
        ],
      );

    if (!rows?.length) {
      throw new BadRequestException(
        'Showcase tidak valid atau bukan bagian dari gudang yang dipilih',
      );
    }

    return rows[0];
  }  
  //==========================================================================
  // ATTRIBUTES
  //==========================================================================

  private buildAttributes(
    attributes?: Record<string, any>,
    barcode?: string | null,
  ) {
    return {
      warna:
        attributes?.warna ??
        null,

      ukuran:
        attributes?.ukuran ??
        null,

      dimensi:
        attributes?.dimensi ??
        null,

      satuan:
        attributes?.satuan ??
        null,

      barcode:
        barcode ??
        attributes?.barcode ??
        null,

      /*
       * Legacy compatibility.
       *
       * Conversion aktual disimpan di
       * inventory.product_unit_conversions.
       */
      konversi:
        attributes?.konversi ??
        1,
    };
  }

  private validateVariantPromotion(data: {
    price?: number | null;
    discount_price?: number | null;
    discount_start_at?: Date | string | null;
    discount_end_at?: Date | string | null;
  }) {
    const sale = Number(data.discount_price ?? 0);
    if (!sale && !data.discount_start_at && !data.discount_end_at) return;
    const regular = Number(data.price ?? 0);
    const start = new Date(String(data.discount_start_at ?? '')).getTime();
    const end = new Date(String(data.discount_end_at ?? '')).getTime();
    if (!regular || !sale || sale >= regular) {
      throw new BadRequestException('Harga promo variant harus lebih rendah dari harga normal.');
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      throw new BadRequestException('Jadwal promo variant tidak valid.');
    }
  }

  //==========================================================================
  // SKU
  //==========================================================================

  private async validateVariantSku(
    productId: string,
    sku?: string | null,
    variantId?: string,
    manager?: EntityManager,
  ) {
    if (!sku?.trim()) {
      return;
    }

    const repo =
      manager
        ? manager.getRepository(
            ProductVariantEntity,
          )
        : this.variantsRepo;

    const existing =
      await repo.findOne({
        where: {
          product_id: productId,
          sku: sku.trim(),
        },
      });

    if (
      existing &&
      existing.id !== variantId
    ) {
      throw new BadRequestException(
        `Variant dengan SKU ${sku} sudah ada`,
      );
    }
  }

  //==========================================================================
  // BASE UNIT
  //==========================================================================

  private async resolveBaseUnit(
    product: any,
    baseUnitId: string | null | undefined,
    units: BulkVariantUnitDto[] | undefined,
    manager: EntityManager,
  ) {
    const requestedBaseUnitId =
      baseUnitId ??
      product.base_unit_id ??
      units?.find(
        unit => unit.is_base === true,
      )?.unit_id ??
      null;

    if (!requestedBaseUnitId) {
      return null;
    }

    await this.validateUnit(
      requestedBaseUnitId,
      manager,
    );

    if (
      product.base_unit_id &&
      product.base_unit_id !==
        requestedBaseUnitId
    ) {
      throw new BadRequestException(
        'Base unit variant harus sama dengan base unit product',
      );
    }

    if (units?.length) {
      const exists =
        units.some(
          unit =>
            unit.unit_id ===
            requestedBaseUnitId,
        );

      if (!exists) {
        throw new BadRequestException(
          'base_unit_id harus terdapat di dalam units',
        );
      }
    }

    return requestedBaseUnitId;
  }

  //==========================================================================
  // UPDATE PRODUCT BASE UNIT
  //==========================================================================

  private async ensureProductBaseUnit(
    product: any,
    baseUnitId: string | null,
    manager: EntityManager,
  ) {
    if (!baseUnitId) {
      return;
    }

    if (
      product.base_unit_id &&
      product.base_unit_id !== baseUnitId
    ) {
      throw new BadRequestException(
        'Base unit product tidak boleh berbeda antar variant',
      );
    }

    if (!product.base_unit_id) {
      await manager.query(
        `
        UPDATE inventory.products
        SET
          base_unit_id = $1,
          updated_at = NOW()
        WHERE id = $2
        `,
        [
          baseUnitId,
          product.id,
        ],
      );

      product.base_unit_id =
        baseUnitId;
    }
  }

  //==========================================================================
  // VALIDATE UNITS
  //==========================================================================

  private async validateUnits(
    product: any,
    units: BulkVariantUnitDto[] | undefined,
    baseUnitId: string | null | undefined,
    manager: EntityManager,
  ) {
    if (!units?.length) {
      return [];
    }

    const seen =
      new Set<string>();

    let baseCount = 0;

    for (const unit of units) {
      if (!unit.unit_id) {
        throw new BadRequestException(
          'unit_id wajib diisi',
        );
      }

      if (
        seen.has(unit.unit_id)
      ) {
        throw new BadRequestException(
          `Unit ${unit.unit_id} tidak boleh duplikat`,
        );
      }

      seen.add(unit.unit_id);

      await this.validateUnit(
        unit.unit_id,
        manager,
      );

      if (unit.is_base === true) {
        baseCount++;
      }

      if (
        unit.conversion !== undefined &&
        unit.conversion < 0
      ) {
        throw new BadRequestException(
          'Conversion tidak boleh negatif',
        );
      }

      if (
        unit.price !== undefined &&
        unit.price < 0
      ) {
        throw new BadRequestException(
          'Harga unit tidak boleh negatif',
        );
      }

      if (
        unit.cost_price !== undefined &&
        unit.cost_price < 0
      ) {
        throw new BadRequestException(
          'Cost price unit tidak boleh negatif',
        );
      }
    }

    if (baseCount > 1) {
      throw new BadRequestException(
        'Hanya boleh ada satu base unit',
      );
    }

    if (baseUnitId) {
      const baseExists =
        units.some(
          unit =>
            unit.unit_id ===
            baseUnitId,
        );

      if (!baseExists) {
        throw new BadRequestException(
          'base_unit_id harus terdapat di dalam units',
        );
      }
    }

    return units;
  }

  //==========================================================================
  // DELETE VARIANT UNIT PRICES
  //==========================================================================

  private async deleteVariantUnitPrices(
    variantId: string,
    manager: EntityManager,
  ) {
    await manager.query(
      `
      DELETE FROM inventory.product_unit_prices
      WHERE variant_id = $1
      `,
      [variantId],
    );
  }

  
  //==========================================================================
  // SAVE VARIANT UNITS
  //==========================================================================

  private async saveVariantUnits(
    product: any,
    variantId: string,
    units: BulkVariantUnitDto[] | undefined,
    baseUnitId: string | null | undefined,
    price: number,
    costPrice: number,
    barcode: string | null | undefined,
    manager: EntityManager,
  ) {
    const resolvedBaseUnitId =
      baseUnitId ??
      product.base_unit_id ??
      units?.find(
        unit => unit.is_base === true,
      )?.unit_id ??
      null;

    if (!resolvedBaseUnitId) {
      throw new BadRequestException(
        'Base unit tidak ditemukan',
      );
    }

    /*
    * ================================================================
    * BASE UNIT PRICE
    *
    * Walaupun units = [], harga satuan dasar tetap harus disimpan.
    * ================================================================
    */
    const baseUnitFromUnits =
      units?.find(
        unit =>
          unit.unit_id ===
          resolvedBaseUnitId,
      );

    await manager.query(
      `
      INSERT INTO inventory.product_unit_prices (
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
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        true,
        true,
        $7,
        $8
      )
      ON CONFLICT (
        product_id,
        variant_id,
        unit_id
      )
      DO UPDATE SET
        price = EXCLUDED.price,
        cost_price = EXCLUDED.cost_price,
        barcode = EXCLUDED.barcode,
        is_default = true,
        is_active = true,
        tenant_id = EXCLUDED.tenant_id,
        unit_uuid = EXCLUDED.unit_uuid,
        updated_at = NOW()
      `,
      [
        product.id,
        variantId,
        resolvedBaseUnitId,

        price ?? 0,

        costPrice ?? 0,

        baseUnitFromUnits?.barcode?.trim() ||
          barcode?.trim() ||
          null,

        product.tenant_id ??
          null,

        product.unit_uuid ??
          null,
      ],
    );

    /*
    * ================================================================
    * ADDITIONAL UNITS / CONVERSION
    * ================================================================
    */
    if (!units?.length) {
      return;
    }

    for (const unit of units) {
      /*
      * Base unit sudah disimpan di atas.
      * Jangan INSERT ulang.
      */
      if (
        unit.unit_id ===
        resolvedBaseUnitId
      ) {
        continue;
      }

      await manager.query(
        `
        INSERT INTO inventory.product_unit_prices (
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
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          false,
          true,
          $7,
          $8
        )
        ON CONFLICT (
          product_id,
          variant_id,
          unit_id
        )
        DO UPDATE SET
          price = EXCLUDED.price,
          cost_price = EXCLUDED.cost_price,
          barcode = EXCLUDED.barcode,
          is_default = false,
          is_active = true,
          tenant_id = EXCLUDED.tenant_id,
          unit_uuid = EXCLUDED.unit_uuid,
          updated_at = NOW()
        `,
        [
          product.id,
          variantId,
          unit.unit_id,
          unit.price ?? 0,
          unit.cost_price ?? 0,
          unit.barcode?.trim() ||
            null,
          product.tenant_id ??
            null,
          product.unit_uuid ??
            null,
        ],
      );

      /*
      * Conversion hanya untuk unit tambahan.
      */
      if (
        unit.conversion !== undefined &&
        unit.conversion !== null
      ) {
        await manager.query(
          `
          INSERT INTO inventory.product_unit_conversions (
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
          VALUES (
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
          ON CONFLICT (
            product_id,
            from_unit_id,
            to_unit_id
          )
          DO UPDATE SET
            multiplier = EXCLUDED.multiplier,
            tenant_id = EXCLUDED.tenant_id,
            unit_uuid = EXCLUDED.unit_uuid,
            is_active = true,
            updated_at = NOW()
          `,
          [
            product.id,
            resolvedBaseUnitId,
            unit.unit_id,
            unit.conversion,
            product.tenant_id ??
              null,
            product.unit_uuid ??
              null,
          ],
        );
      }
    }
  }

  //==========================================================================
  // SAVE VARIANT STOCK
  //==========================================================================

private async saveVariantStock(
  product: any,
  variantId: string,
  warehouseId: string | null | undefined,
  stock: number,
  manager: EntityManager,
) {
  const warehouse =
    await this.validateWarehouse(
      warehouseId,
      product,
      manager,
    );

  const newStock =
    Number(stock ?? 0);

  // =====================================================
  // CARI STOCK EXISTING
  // Jangan menggunakan ON CONFLICT karena unit_uuid
  // bisa NULL pada tenant scope.
  // =====================================================

  const existingRows =
    await manager.query(
      `
      SELECT
        id,
        qty_on_hand,
        qty_reserved
      FROM inventory.inventory_stocks
      WHERE product_id = $1
        AND variant_id = $2
        AND warehouse_id = $3
        AND (
          (
            $4::uuid IS NOT NULL
            AND tenant_id = $4::uuid
            AND unit_uuid IS NULL
          )
          OR
          (
            $5::uuid IS NOT NULL
            AND unit_uuid = $5::uuid
            AND tenant_id IS NULL
          )
        )
      ORDER BY created_at ASC
      LIMIT 1
      `,
      [
        product.id,
        variantId,
        warehouse.id,
        product.tenant_id ?? null,
        product.unit_uuid ?? null,
      ],
    );

  const existing =
    existingRows?.[0] ?? null;

  const oldStock =
    Number(
      existing?.qty_on_hand ?? 0,
    );

  // =====================================================
  // SIMPAN / UPDATE STOCK
  // =====================================================

  if (existing) {
    const qtyReserved =
      Number(
        existing.qty_reserved ?? 0,
      );

    await manager.query(
      `
      UPDATE inventory.inventory_stocks
      SET
        qty_on_hand = $1,
        qty_available = $2,
        last_movement_at =
          CASE
            WHEN $1 <> qty_on_hand
              THEN NOW()
            ELSE last_movement_at
          END,
        updated_at = NOW()
      WHERE id = $3
      `,
      [
        newStock,
        newStock - qtyReserved,
        existing.id,
      ],
    );
  } else {
    await manager.query(
      `
      INSERT INTO inventory.inventory_stocks (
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
      VALUES (
        $1,
        $2,
        $3,
        $4::uuid,
        $5::numeric,
        0,
        $5::numeric,
        NOW(),
        NOW(),
        $6::uuid,
        CASE
          WHEN $5::numeric <> 0
            THEN NOW()
          ELSE NULL
        END
      )
      `,
      [
        product.id,
        variantId,
        warehouse.id,
        product.unit_uuid ?? null,
        newStock,
        product.tenant_id ?? null,
      ],
    );
  }

  // =====================================================
  // STOCK MOVEMENT
  // Hanya jika qty benar-benar berubah
  // =====================================================

console.log('VARIANT STOCK MOVEMENT CHECK', {
  productId: product.id,
  variantId,
  warehouseId: warehouse.id,
  oldStock,
  newStock,
  difference: newStock - oldStock,
  existing: !!existing,
});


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
          variantId,

        warehouse_id:
          warehouse.id,

        tenant_id:
          product.tenant_id ?? null,

        unit_uuid:
          product.unit_uuid ?? null,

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
          existing
            ? MovementReason.ADJUSTMENT
            : MovementReason.OPENING_STOCK,

        qty_before:
          oldStock,

        qty_after:
          newStock,

        source:
          existing
            ? 'VARIANT_UPDATE'
            : 'VARIANT_CREATE',

        reference_id:
          variantId,

        reference_type:
          'PRODUCT_VARIANT',

        movement_date:
          new Date(),
      });

    await movementRepo.save(
      movement,
    );
  }

  // =====================================================
  // STOCK ALERT
  // =====================================================

  const alertRepo =
    manager.getRepository(
      StockAlert,
    );

  const variant =
    await manager.findOne(
      ProductVariantEntity,
      {
        where: {
          id: variantId,
          product_id: product.id,
        },
      },
    );

  const variantMinStock =
    Number(
      variant?.min_stock ?? 0,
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
        'alert.variant_id = :variantId',
        {
          variantId,
        },
      )
      .andWhere(
        'alert.warehouse_id = :warehouseId',
        {
          warehouseId:
            warehouse.id,
        },
      )
      .andWhere(
        product.tenant_id
          ? 'alert.tenant_id = :tenantId AND alert.unit_uuid IS NULL'
          : 'alert.unit_uuid = :unitUuid AND alert.tenant_id IS NULL',
        product.tenant_id
          ? {
              tenantId:
                product.tenant_id,
            }
          : {
              unitUuid:
                product.unit_uuid,
            },
      )
      .getOne();

  if (existingAlert) {
    existingAlert.min_qty =
      variantMinStock;

    await alertRepo.save(
      existingAlert,
    );
  } else {
    const alert =
      alertRepo.create({
        tenant_id:
          product.tenant_id ??
          undefined,

        unit_uuid:
          product.unit_uuid ??
          undefined,

        product_id:
          product.id,

        variant_id:
          variantId,

        warehouse_id:
          warehouse.id,

        min_qty:
          variantMinStock,
      });

    await alertRepo.save(
      alert,
    );
  }

  return warehouse;
}


  //==========================================================================
  // CLEAN UNUSED PRODUCT CONVERSIONS
  //==========================================================================

  private async cleanupProductConversions(
    productId: string,
    manager: EntityManager,
  ) {
    await manager.query(
      `
      DELETE FROM inventory.product_unit_conversions puc
      WHERE puc.product_id = $1
        AND NOT EXISTS (
          SELECT 1
          FROM inventory.product_unit_prices pup
          WHERE pup.product_id = puc.product_id
            AND pup.unit_id = puc.to_unit_id
        )
      `,
      [productId],
    );
  }

  //==========================================================================
  // LOAD VARIANT UNITS
  //==========================================================================

  private async loadVariantUnits(
    productId: string,
    variantId: string,
    manager: EntityManager,
  ): Promise<VariantUnitResponse[]> {
    const rows =
      await manager.query(
        `
        SELECT
          pup.unit_id,
          u.name,
          u.symbol,
          pup.price,
          pup.cost_price,
          pup.barcode,
          pup.is_default,

          CASE
            WHEN pup.is_default = true
              THEN 1
            ELSE COALESCE(
              puc.multiplier,
              1
            )
          END AS conversion

        FROM inventory.product_unit_prices pup

        LEFT JOIN inventory.product_units_configuration u
          ON u.id = pup.unit_id

        LEFT JOIN inventory.products p
          ON p.id = pup.product_id

        LEFT JOIN inventory.product_unit_conversions puc
          ON puc.product_id =
             pup.product_id
          AND puc.from_unit_id =
             p.base_unit_id
          AND puc.to_unit_id =
             pup.unit_id
          AND puc.is_active = true

        WHERE pup.product_id = $1
          AND pup.variant_id = $2

        ORDER BY
          pup.is_default DESC,
          pup.created_at ASC
        `,
        [
          productId,
          variantId,
        ],
      );

    return rows.map(
      (unit: any) => ({
        unit_id:
          unit.unit_id,

        name:
          unit.name ??
          null,

        symbol:
          unit.symbol ??
          null,

        conversion:
          Number(
            unit.conversion ??
              1,
          ),

        price:
          Number(
            unit.price ??
              0,
          ),

        cost_price:
          Number(
            unit.cost_price ??
              0,
          ),

        barcode:
          unit.barcode ??
          null,

        is_base:
          unit.is_default === true,
      }),
    );
  }

  //==========================================================================
  // BUILD RESPONSE
  //==========================================================================

  private async buildVariantResponse(
    variant: ProductVariantEntity,
    productId: string,
    manager: EntityManager,
  ): Promise<VariantResponse> {
    const productRows =
      await manager.query(
        `
        SELECT base_unit_id
        FROM inventory.products
        WHERE id = $1
        LIMIT 1
        `,
        [productId],
      );

    const units =
      await this.loadVariantUnits(
        productId,
        variant.id,
        manager,
      );

    const pricingRows =
      await manager.query(
        `
        SELECT
          price,
          cost_price
        FROM inventory.product_unit_prices
        WHERE product_id = $1
          AND variant_id = $2
        ORDER BY
          is_default DESC,
          created_at ASC
        LIMIT 1
        `,
        [
          productId,
          variant.id,
        ],
      );

    const stockRows =
      await manager.query(
        `
        SELECT
          warehouse_id,
          qty_on_hand
        FROM inventory.inventory_stocks
        WHERE product_id = $1
          AND variant_id = $2
        ORDER BY created_at ASC
        LIMIT 1
        `,
        [
          productId,
          variant.id,
        ],
      );

    const product =
      productRows?.[0];

    const pricing =
      pricingRows?.[0];

    const stock =
      stockRows?.[0];

    const showcaseRows =
      await manager.query(
        `
        SELECT
          s.id,
          s.name,
          s.warehouse_id
        FROM inventory.showcases s
        WHERE s.id = $1
        LIMIT 1
        `,
        [
          variant.showcase_id ??
            null,
        ],
      );

    const showcase =
      showcaseRows?.[0];

    return {
      ...variant,

      base_unit_id:
        product?.base_unit_id ??
        null,

      price:
        Number(
          pricing?.price ??
            variant.price ??
            0,
        ),

      cost_price:
        Number(
          pricing?.cost_price ??
            0,
        ),

      stock:
        Number(
          stock?.qty_on_hand ??
            variant.stock ??
            0,
        ),

      warehouse_id:
        stock?.warehouse_id ??
        null,
      showcase_id:
        showcase?.id ??
        variant.showcase_id ??
        null,

      showcase:
        showcase ??
        null,
      units,
    };
  }

  //==========================================================================
  // LIST
  //==========================================================================

  async findVariantsByProduct(
    productId: string,
    user: any,
    unit_uuid?: string,
  ) {
    const product =
      await this.getProduct(
        productId,
        user,
        unit_uuid,
      );

    const variants =
      await this.variantsRepo.findByProduct(
        product.id,
      );

    const manager =
      this.dataSource.manager;

    const data: VariantResponse[] =
      [];

    for (const variant of variants) {
      data.push(
        await this.buildVariantResponse(
          variant,
          product.id,
          manager,
        ),
      );
    }

    return {
      data,
    };
  }

  //==========================================================================
  // CREATE
  //==========================================================================

  async createVariant(
    productId: string,
    dto: CreateVariantDto,
    user: any,
    unit_uuid?: string,
  ) {
    return this.dataSource.transaction(
      async manager => {
        const product =
          await this.getProduct(
            productId,
            user,
            unit_uuid,
            manager,
          );

        await this.validateVariantSku(
          product.id,
          dto.sku,
          undefined,
          manager,
        );
        this.validateVariantPromotion({ price: dto.price, discount_price: dto.discount_price, discount_start_at: dto.discount_start_at, discount_end_at: dto.discount_end_at });

        const units =
          dto.units as
            | BulkVariantUnitDto[]
            | undefined;

        const baseUnitId =
          await this.resolveBaseUnit(
            product,
            dto.base_unit_id,
            units,
            manager,
          );

        await this.ensureProductBaseUnit(
          product,
          baseUnitId,
          manager,
        );

        if (units !== undefined) {
          await this.validateUnits(
            product,
            units,
            baseUnitId,
            manager,
          );
        }

        //====================================================================
        // WAREHOUSE / SHOWCASE
        //====================================================================

        const warehouse =
          await this.validateWarehouse(
            dto.warehouse_id,
            product,
            manager,
          );

        const showcase =
          await this.validateShowcase(
            dto.showcase_id,
            warehouse.id,
            product,
            manager,
          );

        const name =
          dto.name?.trim() ||
          [
            dto.attributes?.warna,
            dto.attributes?.ukuran,
            dto.attributes?.dimensi,
            dto.attributes?.satuan,
          ]
            .filter(Boolean)
            .join(' - ') ||
          `Variant ${Date.now()}`;

        const variant =
          manager.create(
            ProductVariantEntity,
            {
              product,
              name,
              sku: dto.sku?.trim() || null,
              barcode: dto.barcode?.trim() || null,
              price: dto.price ?? 0,
              discount_price: dto.discount_price ?? null,
              discount_start_at: dto.discount_start_at ? new Date(dto.discount_start_at) : null,
              discount_end_at: dto.discount_end_at ? new Date(dto.discount_end_at) : null,
              stock: dto.stock ?? 0,
              min_stock: dto.min_stock ?? 0,

              showcase_id:
                showcase?.id ?? null,

              /*
               * Scope variant mengikuti product induk.
               */
              tenant_id:
                product.tenant_id ?? null,

              unit_uuid:
                product.unit_uuid ?? null,

              is_active: true,

              attributes:
                this.buildAttributes(
                  dto.attributes,
                  dto.barcode,
                ),
            },
          );

        const saved =
          await manager.save(
            ProductVariantEntity,
            variant,
          );

          await this.saveVariantStock(
            product,
            saved.id,
            dto.warehouse_id,
            dto.stock ?? 0,
            manager,
          );

        if (units !== undefined) {
          await this.saveVariantUnits(
            product,
            saved.id,
            units,
            baseUnitId,
            dto.price ?? 0,
            dto.cost_price ?? 0,
            dto.barcode,
            manager,
          );

            const warehouse =
              await this.validateWarehouse(
                dto.warehouse_id,
                product,
                manager,
              );

            const showcase =
              await this.validateShowcase(
                dto.showcase_id,
                warehouse.id,
                product,
                manager,
              );

          await this.cleanupProductConversions(
            product.id,
            manager,
          );
        }

        return {
          data:
            await this.buildVariantResponse(
              saved,
              product.id,
              manager,
            ),
        };
      },
    );
  }

  //==========================================================================
  // UPDATE
  //==========================================================================

  async updateVariant(
    productId: string,
    variantId: string,
    dto: UpdateVariantDto,
    user: any,
    unit_uuid?: string,
  ) {
    return this.dataSource.transaction(
      async manager => {
        const product =
          await this.getProduct(
            productId,
            user,
            unit_uuid,
            manager,
          );

        const variant =
          await manager.findOne(
            ProductVariantEntity,
            {
              where: {
                id: variantId,
                product_id: product.id,
              },
            },
          );

        if (!variant) {
          throw new NotFoundException(
            'Variant not found',
          );
        }

        this.validateVariantPromotion({
          price: dto.price ?? variant.price,
          discount_price: dto.discount_price !== undefined ? dto.discount_price : variant.discount_price,
          discount_start_at: dto.discount_start_at !== undefined ? dto.discount_start_at : variant.discount_start_at,
          discount_end_at: dto.discount_end_at !== undefined ? dto.discount_end_at : variant.discount_end_at,
        });

        await this.validateVariantSku(
          product.id,
          dto.sku,
          variant.id,
          manager,
        );

        const units =
          dto.units as
            | BulkVariantUnitDto[]
            | undefined;

        const baseUnitId =
          await this.resolveBaseUnit(
            product,
            dto.base_unit_id,
            units,
            manager,
          );

        await this.ensureProductBaseUnit(
          product,
          baseUnitId,
          manager,
        );

        if (units !== undefined) {
          await this.validateUnits(
            product,
            units,
            baseUnitId,
            manager,
          );
        }

        const warehouse =
          await this.validateWarehouse(
            dto.warehouse_id,
            product,
            manager,
          );

        const showcase =
          await this.validateShowcase(
            dto.showcase_id ??
              variant.showcase_id,
            warehouse.id,
            product,
            manager,
          );        
        /*
         * Sinkronkan scope variant dengan product induk.
         *
         * Ini juga memperbaiki data variant lama
         * yang sebelumnya masih NULL.
         */
        variant.tenant_id =
          product.tenant_id ??
          null;

        variant.unit_uuid =
          product.unit_uuid ??
          null;

        if (
          dto.name !== undefined
        ) {
          variant.name =
            dto.name?.trim() ||
            null;
        }

        if (
          dto.sku !== undefined
        ) {
          variant.sku =
            dto.sku?.trim() ||
            null;
        }

        if (
          dto.barcode !== undefined
        ) {
          variant.barcode =
            dto.barcode?.trim() ||
            null;
        }

        if (
          dto.price !== undefined
        ) {
          variant.price =
            dto.price;
        }
        if (dto.discount_price !== undefined) variant.discount_price = dto.discount_price;
        if (dto.discount_start_at !== undefined) variant.discount_start_at = dto.discount_start_at ? new Date(dto.discount_start_at) : null;
        if (dto.discount_end_at !== undefined) variant.discount_end_at = dto.discount_end_at ? new Date(dto.discount_end_at) : null;

        // =====================================================
        // VALIDASI STOCK SAAT UPDATE
        // Stock sama  → boleh
        // Stock berbeda → ditolak
        // =====================================================

        if (dto.stock !== undefined) {
          const stockRows =
            await manager.query(
              `
              SELECT qty_on_hand
              FROM inventory.inventory_stocks
              WHERE product_id = $1
                AND variant_id = $2
                AND warehouse_id = $3
                AND (
                  (
                    $4::uuid IS NOT NULL
                    AND tenant_id = $4::uuid
                    AND unit_uuid IS NULL
                  )
                  OR
                  (
                    $5::uuid IS NOT NULL
                    AND unit_uuid = $5::uuid
                    AND tenant_id IS NULL
                  )
                )
              LIMIT 1
              `,
              [
                product.id,
                variant.id,
                dto.warehouse_id,
                product.tenant_id ?? null,
                product.unit_uuid ?? null,
              ],
            );

          const currentStock =
            Number(
              stockRows?.[0]?.qty_on_hand ?? 0,
            );

          if (
            Number(dto.stock) !==
            currentStock
          ) {
            throw new BadRequestException(
              'Stock variant tidak dapat diubah dari modul Products. Gunakan modul Inventory untuk perubahan stock.',
            );
          }

          // Jangan ubah variant.stock.
        }

        if (dto.min_stock !== undefined) {variant.min_stock = dto.min_stock;}
        if (dto.showcase_id !== undefined) {variant.showcase_id = showcase?.id ?? null;}
        if (dto.variant_kind !== undefined) {variant.variant_kind = dto.variant_kind ??null;}
        if (dto.is_active !== undefined) {variant.is_active = dto.is_active;}
        if (dto.attributes !== undefined || dto.barcode !== undefined
        ) {
          variant.attributes =
            this.buildAttributes(
              {
                ...(variant.attributes ??
                  {}),
                ...(dto.attributes ??
                  {}),
              },
              dto.barcode ??
                variant.barcode,
            );
        }

        const updated =
          await manager.save(
            ProductVariantEntity,
            variant,
          );

          if (
          units !== undefined
        ) {
          await this.deleteVariantUnitPrices(
            updated.id,
            manager,
          );

          await this.saveVariantUnits(
            product,
            updated.id,
            units,
            baseUnitId,
            dto.price ??
              Number(updated.price ?? 0),
            dto.cost_price ?? 0,
            dto.barcode ??
              updated.barcode,
            manager,
          );

          await this.cleanupProductConversions(
            product.id,
            manager,
          );
        }

        return {
          data:
            await this.buildVariantResponse(
              updated,
              product.id,
              manager,
            ),
        };
      },
    );
  }

  //==========================================================================
  // BULK UPSERT
  //==========================================================================

  async bulkUpsertVariants(
    productId: string,
    dto: BulkUpsertVariantDto,
    user: any,
    unit_uuid?: string,
  ) {
    if (
      dto.product_id &&
      dto.product_id !== productId
    ) {
      throw new BadRequestException(
        'product_id tidak sesuai dengan URL',
      );
    }

    if (
      !Array.isArray(
        dto.variants,
      )
    ) {
      throw new BadRequestException(
        'variants harus berupa array',
      );
    }

    return this.dataSource.transaction(
      async manager => {
        const product =
          await this.getProduct(
            productId,
            user,
            unit_uuid,
            manager,
          );

        const results: ProductVariantEntity[] =
          [];

        let bulkBaseUnitId:
          string | null =
            product.base_unit_id ??
            null;

        for (const item of dto.variants) {
          await this.validateVariantSku(
            product.id,
            item.sku,
            item.id,
            manager,
          );

          const units =
            item.units as
              | BulkVariantUnitDto[]
              | undefined;

          const requestedBaseUnitId =
            item.base_unit_id ??
            bulkBaseUnitId;

          const baseUnitId =
            await this.resolveBaseUnit(
              product,
              requestedBaseUnitId,
              units,
              manager,
            );

          if (
            baseUnitId &&
            !bulkBaseUnitId
          ) {
            bulkBaseUnitId =
              baseUnitId;

            await this.ensureProductBaseUnit(
              product,
              baseUnitId,
              manager,
            );
          }

          if (
            baseUnitId &&
            bulkBaseUnitId &&
            baseUnitId !==
              bulkBaseUnitId
          ) {
            throw new BadRequestException(
              'Semua variant dalam satu product harus menggunakan base unit yang sama',
            );
          }

          if (units !== undefined) {
            await this.validateUnits(
              product,
              units,
              baseUnitId,
              manager,
            );
          }

          const warehouse =
            await this.validateWarehouse(
              item.warehouse_id,
              product,
              manager,
            );

          const showcase =
            await this.validateShowcase(
              item.showcase_id,
              warehouse.id,
              product,
              manager,
            );

          const name =
            item.name?.trim() ||
            [
              item.attributes?.warna,
              item.attributes?.ukuran,
              item.attributes?.dimensi,
              item.attributes?.satuan,
            ]
              .filter(Boolean)
              .join(' - ') ||
            `Variant ${Date.now()}`;

          let variant:
            ProductVariantEntity;

          //==================================================================
          // UPDATE EXISTING
          //==================================================================

          if (item.id) {
            const existing =
              await manager.findOne(
                ProductVariantEntity,
                {
                  where: {
                    id: item.id,
                    product_id:
                      product.id,
                  },
                },
              );

            if (!existing) {
              throw new NotFoundException(
                `Variant with id ${item.id} not found`,
              );
            }
            this.validateVariantPromotion({
              price: item.price ?? existing.price,
              discount_price: item.discount_price !== undefined ? item.discount_price : existing.discount_price,
              discount_start_at: item.discount_start_at !== undefined ? item.discount_start_at : existing.discount_start_at,
              discount_end_at: item.discount_end_at !== undefined ? item.discount_end_at : existing.discount_end_at,
            });

            /*
             * Sinkronkan scope dengan product induk.
             */
            existing.tenant_id =
              product.tenant_id ??
              null;

            existing.unit_uuid =
              product.unit_uuid ??
              null;

            if (
              item.name !==
              undefined
            ) {
              existing.name =
                item.name?.trim() ||
                null;
            }

            if (
              item.sku !==
              undefined
            ) {
              existing.sku =
                item.sku?.trim() ||
                null;
            }

            if (
              item.barcode !==
              undefined
            ) {
              existing.barcode =
                item.barcode?.trim() ||
                null;
            }

            if (
              item.price !==
              undefined
            ) {
              existing.price =
                item.price;
            }
            if (item.discount_price !== undefined) existing.discount_price = item.discount_price;
            if (item.discount_start_at !== undefined) existing.discount_start_at = item.discount_start_at ? new Date(item.discount_start_at) : null;
            if (item.discount_end_at !== undefined) existing.discount_end_at = item.discount_end_at ? new Date(item.discount_end_at) : null;

            // =====================================================
            // VALIDASI STOCK SAAT UPDATE EXISTING VARIANT
            // Stock sama     → boleh
            // Stock berbeda  → ditolak
            // =====================================================

            if (item.stock !== undefined) {
              const stockRows =
                await manager.query(
                  `
                  SELECT qty_on_hand
                  FROM inventory.inventory_stocks
                  WHERE product_id = $1
                    AND variant_id = $2
                    AND warehouse_id = $3
                    AND (
                      (
                        $4::uuid IS NOT NULL
                        AND tenant_id = $4::uuid
                        AND unit_uuid IS NULL
                      )
                      OR
                      (
                        $5::uuid IS NOT NULL
                        AND unit_uuid = $5::uuid
                        AND tenant_id IS NULL
                      )
                    )
                  LIMIT 1
                  `,
                  [
                    product.id,
                    existing.id,
                    item.warehouse_id,
                    product.tenant_id ?? null,
                    product.unit_uuid ?? null,
                  ],
                );

              const currentStock =
                Number(
                  stockRows?.[0]?.qty_on_hand ?? 0,
                );

              if (
                Number(item.stock) !==
                currentStock
              ) {
                throw new BadRequestException(
                  'Stock variant tidak dapat diubah dari modul Products. Gunakan modul Inventory untuk perubahan stock.',
                );
              }

              // Jangan ubah existing.stock.
            }

            if (
              item.min_stock !==
              undefined
            ) {
              existing.min_stock =
                item.min_stock;
            }

            if (
              item.showcase_id !==
              undefined
            ) {
              existing.showcase_id =
                showcase?.id ??
                null;
            }

            if (
              item.variant_kind !==
              undefined
            ) {
              existing.variant_kind =
                item.variant_kind ??
                null;
            }

            if (
              item.is_active !==
              undefined
            ) {
              existing.is_active =
                item.is_active;
            }

            if (
              item.attributes !==
                undefined ||
              item.barcode !==
                undefined
            ) {
              existing.attributes =
                this.buildAttributes(
                  {
                    ...(existing.attributes ??
                      {}),
                    ...(item.attributes ??
                      {}),
                  },
                  item.barcode ??
                    existing.barcode,
                );
            }

            variant =
              await manager.save(
                ProductVariantEntity,
                existing,
              );
                            
            if (
              units !== undefined
            ) {
              await this.deleteVariantUnitPrices(
                variant.id,
                manager,
              );

              await this.saveVariantUnits(
                product,
                variant.id,
                units,
                baseUnitId,
                item.price ?? 0,
                item.cost_price ?? 0,
                item.barcode,
                manager,
              );
            }
          }

          //==================================================================
          // CREATE NEW
          //==================================================================

          else {
            this.validateVariantPromotion({ price: item.price, discount_price: item.discount_price, discount_start_at: item.discount_start_at, discount_end_at: item.discount_end_at });
            variant =
              manager.create(
                ProductVariantEntity,
                {
                  product,
                  name,
                  sku: item.sku?.trim() || null,
                  barcode: item.barcode?.trim() || null,
                  price: item.price ?? 0,
                  discount_price: item.discount_price ?? null,
                  discount_start_at: item.discount_start_at ? new Date(item.discount_start_at) : null,
                  discount_end_at: item.discount_end_at ? new Date(item.discount_end_at) : null,
                  stock: item.stock ?? 0,
                  min_stock: item.min_stock ?? 0,
                  showcase_id: showcase?.id ?? null,                  
                  /*
                   * Scope variant mengikuti product induk.
                   */
                  tenant_id: product.tenant_id ?? null,
                  unit_uuid: product.unit_uuid ?? null,
                  variant_kind: item.variant_kind ?? null,
                  is_active: item.is_active ?? true,
                  attributes:
                    this.buildAttributes(
                      item.attributes,
                      item.barcode,
                    ),
                },
              );

            variant =
              await manager.save(
                ProductVariantEntity,
                variant,
              );

              await this.saveVariantStock(
                product,
                variant.id,
                item.warehouse_id,
                item.stock ?? 0,
                manager,
              );

            if (
              units !== undefined
            ) {
              await this.saveVariantUnits(
                product,
                variant.id,
                units,
                baseUnitId,
                item.price ??
                  Number(variant.price ?? 0),
                item.cost_price ?? 0,
                item.barcode ??
                  variant.barcode,
                manager,
              );
            }
          }

          results.push(
            variant,
          );
        }

        await this.cleanupProductConversions(
          product.id,
          manager,
        );

        const output: VariantResponse[] =
          [];

        for (const variant of results) {
          output.push(
            await this.buildVariantResponse(
              variant,
              product.id,
              manager,
            ),
          );
        }

        return {
          data: {
            success: true,
            product_id:
              product.id,
            total:
              output.length,
            variants:
              output,
          },
        };
      },
    );
  }

  //==========================================================================
  // DEACTIVATE ALL
  //==========================================================================

  async deactivateAllByProduct(
    productId: string,
    user: any,
    unit_uuid?: string,
  ) {
    const product =
      await this.getProduct(
        productId,
        user,
        unit_uuid,
      );

    await this.variantsRepo.deactivateAllByProduct(
      product.id,
    );

    return {
      success: true,
      product_id:
        product.id,
    };
  }

  //==========================================================================
  // DELETE ALL
  //==========================================================================

  async deleteByProduct(
    productId: string,
    user: any,
    unit_uuid?: string,
  ) {
    return this.dataSource.transaction(
      async manager => {
        const product =
          await this.getProduct(
            productId,
            user,
            unit_uuid,
            manager,
          );

        await manager.query(
          `
          DELETE FROM inventory.product_unit_prices
          WHERE product_id = $1
          `,
          [product.id],
        );

        await this.cleanupProductConversions(
          product.id,
          manager,
        );

        await manager.delete(
          ProductVariantEntity,
          {
            product_id:
              product.id,
          },
        );
        await manager.query(
          `
          DELETE FROM inventory.inventory_stocks
          WHERE product_id = $1
          `,
          [product.id],
        );
        return {
          success: true,
          product_id:
            product.id,
        };
      },
    );
  }
}
