//============================================================
// apps\api\src\modules\inventory\stock-out\stock-out.services.ts
//============================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DataSource,
  EntityManager,
} from 'typeorm';

import { CreateStockOutDto } from './dto/create-stock-out.dto';
import { QueryStockOutDto } from './dto/query-stock-out.dto';

import { ProductEntity } from '../../../productions/products/entities/product.entity';
import { ProductVariantEntity } from '../../../productions/products/entities/product-variant.entity';

import { StockMovement } from '../stock-movements/entities/stock-movement.entity';
import { StockAlert } from '../stock-alerts/entities/stock-alert.entity';

import { MovementDirection } from '../inventory/enums/movement-direction.enum';

@Injectable()
export class StockOutService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  // ===========================================================================
  // CREATE STOCK OUT
  // ===========================================================================

  async create(
    dto: CreateStockOutDto,
    user: any,
  ) {
    return this.dataSource.transaction(
      async (manager) => {
        const scope =
          await this.resolveScope(
            manager,
            dto,
            user,
          );

        if (!dto.items?.length) {
          throw new BadRequestException(
            'Stock Out minimal memiliki satu item.',
          );
        }

        const movementDate =
          dto.movement_date
            ? new Date(dto.movement_date)
            : new Date();

        if (
          Number.isNaN(
            movementDate.getTime(),
          )
        ) {
          throw new BadRequestException(
            'movement_date tidak valid.',
          );
        }

        const results: any[] = [];

        for (const item of dto.items) {
          if (
            !item.quantity ||
            Number(item.quantity) <= 0
          ) {
            throw new BadRequestException(
              `Quantity Stock Out untuk product ${item.product_id} harus lebih besar dari 0.`,
            );
          }

          // -------------------------------------------------------------------
          // PRODUCT
          // -------------------------------------------------------------------

          const product =
            await manager
              .getRepository(ProductEntity)
              .createQueryBuilder(
                'product',
              )
              .where(
                'product.id = :productId',
                {
                  productId:
                    item.product_id,
                },
              )
              .andWhere(
                'product.is_active = true',
              )
              .andWhere(
                scope.tenant_id !==
                  null
                  ? `
                    product.tenant_id = :tenantId
                    AND product.unit_uuid IS NULL
                  `
                  : `
                    product.tenant_id IS NULL
                    AND product.unit_uuid = :unitUuid
                  `,
              )
              .setParameters(
                scope.tenant_id !==
                  null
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

          if (!product) {
            throw new NotFoundException(
              `Product ${item.product_id} tidak ditemukan atau tidak sesuai scope.`,
            );
          }

          // -------------------------------------------------------------------
          // VARIANT
          // -------------------------------------------------------------------

          let variant:
            | ProductVariantEntity
            | null = null;

          if (item.variant_id) {
            variant =
              await manager
                .getRepository(
                  ProductVariantEntity,
                )
                .createQueryBuilder(
                  'variant',
                )
                .where(
                  'variant.id = :variantId',
                  {
                    variantId:
                      item.variant_id,
                  },
                )
                .andWhere(
                  'variant.product_id = :productId',
                  {
                    productId:
                      product.id,
                  },
                )
                .andWhere(
                  'variant.is_active = true',
                )
                .andWhere(
                  scope.tenant_id !==
                    null
                    ? `
                      variant.tenant_id = :tenantId
                      AND variant.unit_uuid IS NULL
                    `
                    : `
                      variant.tenant_id IS NULL
                      AND variant.unit_uuid = :unitUuid
                    `,
                )
                .setParameters(
                  scope.tenant_id !==
                    null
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

            if (!variant) {
              throw new NotFoundException(
                `Variant ${item.variant_id} tidak ditemukan atau tidak sesuai scope.`,
              );
            }
          }

          // -------------------------------------------------------------------
          // WAREHOUSE
          // -------------------------------------------------------------------

          const warehouse =
            await this.validateWarehouse(
              manager,
              item.warehouse_id,
              scope,
            );

          if (!warehouse) {
            throw new NotFoundException(
              `Warehouse ${item.warehouse_id} tidak ditemukan atau tidak sesuai scope.`,
            );
          }

          // -------------------------------------------------------------------
          // UNIT / CONVERSION
          // -------------------------------------------------------------------

          const quantityInBaseUnit =
            await this.resolveQuantityInBaseUnit(
              manager,
              item.product_id,
              item.unit_id ?? null,
              Number(item.quantity),
              product.base_unit_id,
              scope,
            );

          if (
            quantityInBaseUnit <= 0
          ) {
            throw new BadRequestException(
              'Quantity hasil konversi harus lebih besar dari 0.',
            );
          }

          // -------------------------------------------------------------------
          // LOCK CURRENT STOCK
          // -------------------------------------------------------------------

          const stockRows =
            await manager.query(
              `
              SELECT
                id,
                product_id,
                variant_id,
                warehouse_id,
                unit_uuid,
                tenant_id,
                company_id,
                qty_on_hand,
                qty_reserved,
                qty_available,
                last_movement_at
              FROM inventory.inventory_stocks
              WHERE product_id = $1
                AND warehouse_id = $2
                AND (
                  variant_id = $3
                  OR (
                    variant_id IS NULL
                    AND $3::uuid IS NULL
                  )
                )
                AND (
                  (
                    tenant_id = $4
                    AND unit_uuid IS NULL
                  )
                  OR
                  (
                    tenant_id IS NULL
                    AND unit_uuid = $5
                  )
                )
              FOR UPDATE
              `,
              [
                product.id,
                item.warehouse_id,
                item.variant_id ??
                  null,
                scope.tenant_id,
                scope.unit_uuid,
              ],
            );

          const currentStock =
            stockRows[0] ?? null;

          if (!currentStock) {
            throw new BadRequestException(
              `Stock product ${item.product_id} pada warehouse ${item.warehouse_id} belum tersedia.`,
            );
          }

          const qtyBefore =
            Number(
              currentStock.qty_on_hand ??
                0,
            );

          const qtyReserved =
            Number(
              currentStock.qty_reserved ??
                0,
            );

          const qtyAvailableBefore =
            Number(
              currentStock.qty_available ??
                qtyBefore -
                  qtyReserved,
            );

          // -------------------------------------------------------------------
          // VALIDATE STOCK
          // -------------------------------------------------------------------

          if (
            quantityInBaseUnit >
            qtyAvailableBefore
          ) {
            throw new BadRequestException(
              `Stock tidak mencukupi untuk product ${item.product_id}. Tersedia ${qtyAvailableBefore}, diminta ${quantityInBaseUnit}.`,
            );
          }

          // -------------------------------------------------------------------
          // UPDATE INVENTORY STOCK
          // -------------------------------------------------------------------

          const qtyAfter =
            qtyBefore -
            quantityInBaseUnit;

          const qtyAvailableAfter =
            qtyAfter -
            qtyReserved;

          await manager.query(
            `
            UPDATE inventory.inventory_stocks
            SET
              qty_on_hand = $1,
              qty_available = $2,
              last_movement_at = $3,
              updated_at = NOW()
            WHERE id = $4
            `,
            [
              qtyAfter,
              qtyAvailableAfter,
              movementDate,
              currentStock.id,
            ],
          );

          // -------------------------------------------------------------------
          // STOCK MOVEMENT
          // -------------------------------------------------------------------

          const costPerUnit =
            variant?.cost_price ??
            product.cost_price ??
            null;

          const totalCost =
            costPerUnit !== null
              ? Number(
                  costPerUnit,
                ) *
                quantityInBaseUnit
              : null;

          const movement =
            manager
              .getRepository(
                StockMovement,
              )
              .create({
                tenant_id:
                  scope.tenant_id,

                unit_uuid:
                  scope.unit_uuid,

                product_id:
                  product.id,

                variant_id:
                  item.variant_id ??
                  null,

                warehouse_id:
                  item.warehouse_id,

                movement_type: 'OUT',

                quantity:
                  quantityInBaseUnit,

                movement_direction:
                  MovementDirection.OUT,

                movement_reason: String(
                  dto.reason ?? 'sale',
                )
                  .trim()
                  .toLowerCase(),

                qty_before:
                  qtyBefore,

                qty_after:
                  qtyAfter,

                cost_price:
                  costPerUnit,

                cost_per_unit:
                  costPerUnit,

                total_cost:
                  totalCost,

                source: 'STOCK_OUT',

                reference_id: null,

                reference_type:
                  'STOCK_OUT',

                notes: [
                  dto.reference_number
                    ? `Reference: ${dto.reference_number}`
                    : null,

                  dto.note ?? null,

                  item.note ?? null,
                ]
                  .filter(Boolean)
                  .join(' | ') ||
                  null,

                created_by:
                  user?.id ??
                  null,

                movement_date:
                  movementDate,
              });

          const savedMovement =
            await manager
              .getRepository(
                StockMovement,
              )
              .save(movement);

          // -------------------------------------------------------------------
          // STOCK ALERT
          // -------------------------------------------------------------------

          const minQty =
            Math.max(
              0,
              Math.ceil(
                Number(
                  variant?.min_stock ??
                    product.min_stock ??
                    0,
                ),
              ),
            );

          const alertRepo =
            manager.getRepository(
              StockAlert,
            );

          let alert =
            await alertRepo
              .createQueryBuilder(
                'alert',
              )
              .where(
                'alert.product_id = :productId',
                {
                  productId:
                    product.id,
                },
              )
              .andWhere(
                `
                (
                  alert.variant_id = :variantId
                  OR
                  (
                    alert.variant_id IS NULL
                    AND :variantId::uuid IS NULL
                  )
                )
                `,
              )
              .andWhere(
                'alert.warehouse_id = :warehouseId',
                {
                  warehouseId:
                    item.warehouse_id,
                },
              )
              .andWhere(
                scope.tenant_id !==
                  null
                  ? `
                    alert.tenant_id = :tenantId
                    AND alert.unit_uuid IS NULL
                  `
                  : `
                    alert.tenant_id IS NULL
                    AND alert.unit_uuid = :unitUuid
                  `,
              )
              .setParameters({
                variantId:
                  item.variant_id ??
                  null,

                ...(scope.tenant_id !==
                null
                  ? {
                      tenantId:
                        scope.tenant_id,
                    }
                  : {
                      unitUuid:
                        scope.unit_uuid,
                    }),
              })
              .getOne();

          if (alert) {
            alert.min_qty =
              minQty;

            await alertRepo.save(
              alert,
            );
          } else {
            alert =
              alertRepo.create({
                tenant_id:
                  scope.tenant_id,

                unit_uuid:
                  scope.unit_uuid,

                product_id:
                  product.id,

                variant_id:
                  item.variant_id ??
                  null,

                warehouse_id:
                  item.warehouse_id,

                min_qty:
                  minQty,
              });

            await alertRepo.save(
              alert,
            );
          }

          results.push({
            stock_id:
              currentStock.id,

            movement_id:
              savedMovement.id,

            product_id:
              product.id,

            variant_id:
              item.variant_id ??
              null,

            warehouse_id:
              item.warehouse_id,

            quantity:
              quantityInBaseUnit,

            qty_before:
              qtyBefore,

            qty_after:
              qtyAfter,

            qty_available:
              qtyAvailableAfter,
          });
        }

        return {
          success: true,
          message:
            'Stock Out berhasil diproses.',
          data: results,
        };
      },
    );
  }

  // ===========================================================================
  // FIND ALL STOCK OUT
  // ===========================================================================

  async findAll(
    query: QueryStockOutDto,
    user: any,
  ) {
    const scope =
      await this.resolveScope(
        this.dataSource.manager,
        query,
        user,
      );

    const page = Math.max(
      1,
      Number(query.page ?? 1),
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number(query.limit ?? 20),
      ),
    );

    const offset =
      (page - 1) * limit;

    const params: any[] = [];

    let where = `
      sm.source = 'STOCK_OUT'
      AND sm.movement_direction = $1
    `;

    params.push(
      MovementDirection.OUT,
    );

    if (
      scope.tenant_id !== null
    ) {
      params.push(
        scope.tenant_id,
      );

      where += `
        AND sm.tenant_id = $${params.length}
        AND sm.unit_uuid IS NULL
      `;
    } else {
      params.push(
        scope.unit_uuid,
      );

      where += `
        AND sm.tenant_id IS NULL
        AND sm.unit_uuid = $${params.length}
      `;
    }

    if (query.product_id) {
      params.push(
        query.product_id,
      );

      where += `
        AND sm.product_id = $${params.length}
      `;
    }

    if (query.variant_id) {
      params.push(
        query.variant_id,
      );

      where += `
        AND sm.variant_id = $${params.length}
      `;
    }

    if (query.warehouse_id) {
      params.push(
        query.warehouse_id,
      );

      where += `
        AND sm.warehouse_id = $${params.length}
      `;
    }

    if (query.reason) {
      params.push(
        String(query.reason)
          .trim()
          .toLowerCase(),
      );

      where += `
        AND sm.movement_reason = $${params.length}
      `;
    }

    if (query.date_from) {
      params.push(
        query.date_from,
      );

      where += `
        AND sm.movement_date >= $${params.length}
      `;
    }

    if (query.date_to) {
      params.push(
        query.date_to,
      );

      where += `
        AND sm.movement_date <= $${params.length}
      `;
    }

    if (
      query.reference_number
    ) {
      params.push(
        `%${query.reference_number}%`,
      );

      where += `
        AND sm.notes ILIKE $${params.length}
      `;
    }

    if (query.search) {
      params.push(`%${query.search}%`);

      where += `
        AND (
          CAST(sm.product_id AS TEXT) ILIKE $${params.length}
          OR CAST(sm.variant_id AS TEXT) ILIKE $${params.length}
          OR sm.notes ILIKE $${params.length}
          OR CAST(sm.movement_reason AS TEXT) ILIKE $${params.length}
        )
      `;
    }

    // -------------------------------------------------------------------------
    // COUNT
    // -------------------------------------------------------------------------

    const countResult =
      await this.dataSource.query(
        `
        SELECT COUNT(*)::int AS total
        FROM inventory.stock_movements sm
        WHERE ${where}
        `,
        params,
      );

    const total = Number(
      countResult[0]?.total ?? 0,
    );

    // -------------------------------------------------------------------------
    // DATA
    // -------------------------------------------------------------------------

    const dataParams = [
      ...params,
    ];

    dataParams.push(limit);

    const limitIndex =
      dataParams.length;

    dataParams.push(offset);

    const offsetIndex =
      dataParams.length;

    const data =
      await this.dataSource.query(
        `
        SELECT
          sm.id,

          sm.tenant_id,
          sm.unit_uuid,

          sm.product_id,
          sm.variant_id,
          sm.warehouse_id,

          sm.movement_type,
          sm.quantity,
          sm.movement_direction,
          sm.movement_reason,

          sm.qty_before,
          sm.qty_after,

          sm.cost_price,
          sm.cost_per_unit,
          sm.total_cost,

          sm.source,
          sm.reference_id,
          sm.reference_type,
          sm.notes,

          sm.created_by,
          sm.movement_date,
          sm.created_at

        FROM inventory.stock_movements sm

        WHERE ${where}

        ORDER BY
          sm.movement_date DESC,
          sm.created_at DESC

        LIMIT $${limitIndex}
        OFFSET $${offsetIndex}
        `,
        dataParams,
      );

    return {
      success: true,

      data,

      meta: {
        page,
        limit,
        total,

        total_pages:
          total > 0
            ? Math.ceil(
                total / limit,
              )
            : 0,
      },
    };
  }

  // ===========================================================================
  // RESOLVE SCOPE
  // ===========================================================================

  private async resolveScope(
    manager: EntityManager,
    dto: any,
    user: any,
  ) {
    const requestedTenant =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : null;

    const requestedUnit =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : null;

    const tenantId =
      requestedTenant ??
      user?.tenant_id ??
      null;

    const unitUuid =
      requestedUnit ??
      user?.unit_uuid ??
      null;

    const hasTenant =
      tenantId !== null &&
      tenantId !== undefined;

    const hasUnit =
      unitUuid !== null &&
      unitUuid !== undefined;

    // -------------------------------------------------------------------------
    // XOR
    // -------------------------------------------------------------------------

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        'Scope harus memiliki tepat satu: tenant_id atau unit_uuid.',
      );
    }

    // -------------------------------------------------------------------------
    // TENANT SCOPE
    // -------------------------------------------------------------------------

    if (hasTenant) {
      if (
        user?.tenant_id &&
        String(
          user.tenant_id,
        ) !==
          String(tenantId)
      ) {
        throw new BadRequestException(
          'tenant_id tidak sesuai dengan user.',
        );
      }

      return {
        tenant_id: tenantId,
        unit_uuid: null,
        company_id: null,
      };
    }

    // -------------------------------------------------------------------------
    // UNIT / COMPANY SCOPE
    // -------------------------------------------------------------------------

    if (
      user?.unit_uuid &&
      String(
        user.unit_uuid,
      ) !==
        String(unitUuid)
    ) {
      throw new BadRequestException(
        'unit_uuid tidak sesuai dengan user.',
      );
    }

    const companyRows =
      await manager.query(
        `
        SELECT
          unit_uuid,
          company_id
        FROM companies.company_units
        WHERE unit_uuid = $1
        LIMIT 1
        `,
        [unitUuid],
      );

    if (!companyRows.length) {
      throw new NotFoundException(
        `Company unit ${unitUuid} tidak ditemukan.`,
      );
    }

    return {
      tenant_id: null,
      unit_uuid: unitUuid,
      company_id:
        companyRows[0].company_id,
    };
  }

  // ===========================================================================
  // VALIDATE WAREHOUSE
  // ===========================================================================

  private async validateWarehouse(
    manager: EntityManager,
    warehouseId: string,
    scope: {
      tenant_id: string | null;
      unit_uuid: string | null;
      company_id: string | null;
    },
  ) {
    let rows: any[];

    if (
      scope.tenant_id !== null
    ) {
      rows = await manager.query(
        `
        SELECT id
        FROM inventory.inventory_warehouses
        WHERE id = $1
          AND is_active = true
          AND tenant_id = $2
          AND unit_uuid IS NULL
        LIMIT 1
        `,
        [
          warehouseId,
          scope.tenant_id,
        ],
      );
    } else {
      rows = await manager.query(
        `
        SELECT id
        FROM inventory.inventory_warehouses
        WHERE id = $1
          AND is_active = true
          AND tenant_id IS NULL
          AND unit_uuid = $2
        LIMIT 1
        `,
        [
          warehouseId,
          scope.unit_uuid,
        ],
      );
    }

    return rows[0] ?? null;
  }

  // ===========================================================================
  // UNIT CONVERSION
  // ===========================================================================

  private async resolveQuantityInBaseUnit(
    manager: EntityManager,
    productId: string,
    unitId: string | null,
    quantity: number,
    productBaseUnitId: string | null,
    scope: {
      tenant_id: string | null;
      unit_uuid: string | null;
    },
  ) {
    if (!unitId) {
      return quantity;
    }

    if (
      productBaseUnitId &&
      String(unitId) ===
        String(productBaseUnitId)
    ) {
      return quantity;
    }

    const rows =
      await manager.query(
        `
        SELECT
          puc.multiplier
        FROM inventory.product_unit_conversions puc
        WHERE puc.product_id = $1
          AND puc.from_unit_id = $2
          AND puc.to_unit_id = $3
          AND puc.is_active = true
          AND (
            (
              puc.tenant_id = $4
              AND puc.unit_uuid IS NULL
            )
            OR
            (
              puc.tenant_id IS NULL
              AND puc.unit_uuid = $5
            )
          )
        LIMIT 1
        `,
        [
          productId,
          productBaseUnitId,
          unitId,
          scope.tenant_id,
          scope.unit_uuid,
        ],
      );

    if (!rows.length) {
      throw new BadRequestException(
        `Konversi unit ${unitId} ke base unit tidak ditemukan untuk product ${productId}.`,
      );
    }

    const multiplier =
      Number(
        rows[0].multiplier,
      );

    if (
      !Number.isFinite(
        multiplier,
      ) ||
      multiplier <= 0
    ) {
      throw new BadRequestException(
        `Multiplier unit ${unitId} tidak valid.`,
      );
    }

    return (
      quantity * multiplier
    );
  }
}