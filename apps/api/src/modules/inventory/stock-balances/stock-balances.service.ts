//========================================================================
// apps\api\src\modules\inventory\stock-balances\stock-balances.service.ts
//========================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
  SelectQueryBuilder,
} from "typeorm";

import {
  StockBalanceEntity,
} from "./entities/stock-balance.entity";

import {
  CreateStockBalanceDto,
} from "./dto/create-stock-balance.dto";

import {
  UpdateStockBalanceDto,
} from "./dto/update-stock-balance.dto";

import {
  ProductEntity,
} from "../../../productions/products/entities/product.entity";

import {
  ProductVariantEntity,
} from "../../../productions/products/entities/product-variant.entity";

import {
  WarehouseEntity,
} from "../warehouses/entities/warehouses.entity";

import {
  StockMovement,
} from "../stock-movements/entities/stock-movement.entity";

@Injectable()
export class StockBalancesService {
  constructor(
    @InjectRepository(StockBalanceEntity)
    private readonly repo: Repository<StockBalanceEntity>,

    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,

    @InjectRepository(ProductVariantEntity)
    private readonly variantRepo: Repository<ProductVariantEntity>,

    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepo: Repository<WarehouseEntity>,

    @InjectRepository(StockMovement)
    private readonly movementRepo: Repository<StockMovement>,
  ) {}

  //========================================================================
  // VALIDATE SCOPE
  //========================================================================

  private validateOwnership(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const hasTenant = Boolean(tenantId);
    const hasUnit = Boolean(unitUuid);

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        "Stock harus memiliki TENANT atau UNIT, bukan keduanya",
      );
    }
  }

  //========================================================================
  // VALIDATE STOCK
  //========================================================================

  private validateStockValues(
    qtyOnHand: number,
    qtyReserved: number,
  ) {
    if (qtyOnHand < 0) {
      throw new BadRequestException(
        "qty_on_hand tidak boleh kurang dari 0",
      );
    }

    if (qtyReserved < 0) {
      throw new BadRequestException(
        "qty_reserved tidak boleh kurang dari 0",
      );
    }

    if (qtyReserved > qtyOnHand) {
      throw new BadRequestException(
        "qty_reserved tidak boleh lebih besar dari qty_on_hand",
      );
    }
  }

  //========================================================================
  // CALCULATE AVAILABLE
  //========================================================================

  private calculateAvailableStock(
    qtyOnHand: number,
    qtyReserved: number,
  ) {
    return qtyOnHand - qtyReserved;
  }

  //========================================================================
  // APPLY STOCK SCOPE
  //========================================================================

  private applyStockScope(
    query: SelectQueryBuilder<StockBalanceEntity>,
    tenantId?: string,
    unitUuid?: string,
  ) {
    this.validateOwnership(
      tenantId,
      unitUuid,
    );

    if (tenantId) {
      query
        .where(
          "sb.tenant_id = :tenantId",
          { tenantId },
        )
        .andWhere(
          "sb.unit_uuid IS NULL",
        );
    } else {
      query
        .where(
          "sb.unit_uuid = :unitUuid",
          { unitUuid },
        )
        .andWhere(
          "sb.tenant_id IS NULL",
        );
    }

    return query;
  }

  //========================================================================
  // APPLY MOVEMENT SCOPE
  //========================================================================

  private applyMovementScope(
    query: SelectQueryBuilder<StockMovement>,
    tenantId?: string,
    unitUuid?: string,
  ) {
    this.validateOwnership(
      tenantId,
      unitUuid,
    );

    if (tenantId) {
      query
        .where(
          "sm.tenant_id = :tenantId",
          { tenantId },
        )
        .andWhere(
          "sm.unit_uuid IS NULL",
        );
    } else {
      query
        .where(
          "sm.unit_uuid = :unitUuid",
          { unitUuid },
        )
        .andWhere(
          "sm.tenant_id IS NULL",
        );
    }

    return query;
  }

  //========================================================================
  // APPLY WAREHOUSE SCOPE
  //========================================================================

  private applyWarehouseScope(
    query: SelectQueryBuilder<WarehouseEntity>,
    tenantId?: string,
    unitUuid?: string,
  ) {
    this.validateOwnership(
      tenantId,
      unitUuid,
    );

    if (tenantId) {
      query
        .where(
          "w.tenant_id = :tenantId",
          { tenantId },
        )
        .andWhere(
          "w.unit_uuid IS NULL",
        );
    } else {
      query
        .where(
          "w.unit_uuid = :unitUuid",
          { unitUuid },
        )
        .andWhere(
          "w.tenant_id IS NULL",
        );
    }

    return query;
  }

  //========================================================================
  // FIND ALL
  //========================================================================

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    warehouseId?: string,
  ) {
    const query =
      this.repo.createQueryBuilder("sb");

    this.applyStockScope(
      query,
      tenantId,
      unitUuid,
    );

    if (warehouseId) {
      query.andWhere(
        "sb.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    return query
      .orderBy(
        "sb.updated_at",
        "DESC",
      )
      .getMany();
  }

  //========================================================================
  // DASHBOARD
  //========================================================================

  async getDashboard(
    tenantId?: string,
    unitUuid?: string,
    range = "30d",
    warehouseId?: string,
  ) {
    this.validateOwnership(
      tenantId,
      unitUuid,
    );

    const days =
      range === "7d"
        ? 7
        : range === "90d"
          ? 90
          : 30;

    const fromDate =
      new Date();

    fromDate.setDate(
      fromDate.getDate() - days,
    );

    //======================================================================
    // CURRENT STOCK
    //======================================================================

    const stockQuery =
      this.repo
        .createQueryBuilder("sb")
        .leftJoin(
          ProductEntity,
          "p",
          "p.id = sb.product_id",
        )
        .leftJoin(
          ProductVariantEntity,
          "v",
          "v.id = sb.variant_id",
        )
        .leftJoin(
          WarehouseEntity,
          "w",
          "w.id = sb.warehouse_id",
        );

    this.applyStockScope(
      stockQuery,
      tenantId,
      unitUuid,
    );

    if (warehouseId) {
      stockQuery.andWhere(
        "sb.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    const stocks =
      await stockQuery
        .select([
          "sb.id AS id",
          "sb.product_id AS product_id",
          "sb.variant_id AS variant_id",
          "sb.warehouse_id AS warehouse_id",
          "sb.qty_on_hand AS qty_on_hand",
          "sb.qty_reserved AS qty_reserved",
          "sb.qty_available AS qty_available",
          "p.name AS product_name",
          "p.min_stock AS product_min_stock",
          "p.cost_price AS product_cost_price",
          "p.is_unlimited_stock AS is_unlimited_stock",
          "v.name AS variant_name",
          "v.min_stock AS variant_min_stock",
          "w.name AS warehouse_name",
        ])
        .orderBy(
          "sb.qty_on_hand",
          "ASC",
        )
        .getRawMany();

    //======================================================================
    // SUMMARY
    //======================================================================

    const totalProduct =
      new Set(
        stocks.map(
          (item: any) =>
            item.product_id,
        ),
      ).size;

    const totalVariant =
      new Set(
        stocks
          .filter(
            (item: any) =>
              item.variant_id !== null &&
              item.variant_id !== undefined,
          )
          .map(
            (item: any) =>
              item.variant_id,
          ),
      ).size;

    const lowStock =
      stocks.filter(
        (item: any) => {
          const minStock =
            item.variant_id
              ? Number(
                  item.variant_min_stock ??
                    item.product_min_stock ??
                    0,
                )
              : Number(
                  item.product_min_stock ??
                    0,
                );

          return (
            Number(
              item.qty_available ?? 0,
            ) <= minStock
          );
        },
      ).length;

    const inventoryValue =
      stocks.reduce(
        (
          total: number,
          item: any,
        ) => {
          if (
            item.is_unlimited_stock
          ) {
            return total;
          }

          return (
            total +
            Number(
              item.qty_on_hand ?? 0,
            ) *
              Number(
                item.variant_id
                  ? item.variant_cost_price ??
                      item.product_cost_price ??
                      0
                  : item.product_cost_price ??
                      0,
              )
          );
        },
        0,
      );

    //======================================================================
    // MOVEMENT SUMMARY
    //======================================================================

    const movementSummaryQuery =
      this.movementRepo
        .createQueryBuilder("sm");

    this.applyMovementScope(
      movementSummaryQuery,
      tenantId,
      unitUuid,
    );

    movementSummaryQuery
      .andWhere(
        "sm.movement_date >= :fromDate",
        { fromDate },
      );

    if (warehouseId) {
      movementSummaryQuery.andWhere(
        "sm.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    const movementSummary =
      await movementSummaryQuery
        .select(
          "UPPER(CAST(sm.movement_direction AS text))",
          "direction",
        )
        .addSelect(
          "COALESCE(SUM(sm.quantity), 0)",
          "quantity",
        )
        .groupBy(
          "UPPER(CAST(sm.movement_direction AS text))",
        )
        .getRawMany();

    const stockIn =
      Number(
        movementSummary.find(
          (item: any) =>
            item.direction === "IN",
        )?.quantity ?? 0,
      );

    const stockOut =
      Number(
        movementSummary.find(
          (item: any) =>
            item.direction === "OUT",
        )?.quantity ?? 0,
      );

    //======================================================================
    // WAREHOUSES
    //======================================================================

    const warehouseQuery =
      this.warehouseRepo
        .createQueryBuilder("w");

    this.applyWarehouseScope(
      warehouseQuery,
      tenantId,
      unitUuid,
    );

    warehouseQuery.andWhere(
      "w.is_active = true",
    );

    const warehouses =
      await warehouseQuery
        .select([
          "w.id AS id",
          "w.name AS name",
        ])
        .orderBy(
          "w.name",
          "ASC",
        )
        .getRawMany();

    //======================================================================
    // CRITICAL ITEMS
    //======================================================================

    const criticalItems =
      stocks
        .filter(
          (item: any) => {
            const minStock =
              item.variant_id
                ? Number(
                    item.variant_min_stock ??
                      item.product_min_stock ??
                      0,
                  )
                : Number(
                    item.product_min_stock ??
                      0,
                  );

            return (
              Number(
                item.qty_available ?? 0,
              ) <= minStock
            );
          },
        )
        .map(
          (item: any) => {
            const minStock =
              item.variant_id
                ? Number(
                    item.variant_min_stock ??
                      item.product_min_stock ??
                      0,
                  )
                : Number(
                    item.product_min_stock ??
                      0,
                  );

            return {
              id: item.id,

              productId:
                item.product_id,

              variantId:
                item.variant_id ??
                null,

              name:
                item.variant_name
                  ? `${item.product_name} - ${item.variant_name}`
                  : item.product_name,

              stock:
                Number(
                  item.qty_available ?? 0,
                ),

              minStock,

              warehouseId:
                item.warehouse_id ??
                null,

              warehouseName:
                item.warehouse_name ??
                null,
            };
          },
        );

    //======================================================================
    // RECENT ACTIVITIES
    //======================================================================

    const activityQuery =
      this.movementRepo
        .createQueryBuilder("sm")
        .leftJoin(
          ProductEntity,
          "p",
          "p.id = sm.product_id",
        )
        .leftJoin(
          ProductVariantEntity,
          "v",
          "v.id = sm.variant_id",
        );

    this.applyMovementScope(
      activityQuery,
      tenantId,
      unitUuid,
    );

    if (warehouseId) {
      activityQuery.andWhere(
        "sm.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    const activitiesRaw =
      await activityQuery
        .select([
          "sm.id AS id",
          "sm.movement_direction AS movement_direction",
          "sm.movement_reason AS movement_reason",
          "sm.movement_type AS movement_type",
          "sm.quantity AS quantity",
          "sm.movement_date AS movement_date",
          "p.name AS product_name",
          "v.name AS variant_name",
        ])
        .orderBy(
          "sm.movement_date",
          "DESC",
        )
        .limit(10)
        .getRawMany();

    const activities =
      activitiesRaw.map(
        (item: any) => {
          const direction =
            String(
              item.movement_direction ??
                "",
            ).toUpperCase();

          const movementType =
            String(
              item.movement_type ??
                "",
            ).toLowerCase();

          let type:
            | "in"
            | "out"
            | "adjustment"
            | "opname"
            | "import" =
            "adjustment";

          if (
            direction === "IN"
          ) {
            type = "in";
          } else if (
            direction === "OUT"
          ) {
            type = "out";
          } else if (
            movementType.includes(
              "opname",
            )
          ) {
            type = "opname";
          } else if (
            movementType.includes(
              "import",
            )
          ) {
            type = "import";
          }

          const productName =
            item.variant_name
              ? `${item.product_name} - ${item.variant_name}`
              : item.product_name;

          return {
            id: item.id,

            text:
              item.movement_reason
                ? `${item.movement_reason} - ${productName}`
                : `${type === "in" ? "Stok masuk" : type === "out" ? "Stok keluar" : "Aktivitas stok"} - ${productName}`,

            time:
              item.movement_date,

            type,

            quantity:
              Number(
                item.quantity ?? 0,
              ),
          };
        },
      );

    //======================================================================
    // MOVEMENT CHART
    //======================================================================

    const movementChartQuery =
      this.movementRepo
        .createQueryBuilder("sm");

    this.applyMovementScope(
      movementChartQuery,
      tenantId,
      unitUuid,
    );

    movementChartQuery.andWhere(
      "sm.movement_date >= :fromDate",
      { fromDate },
    );

    if (warehouseId) {
      movementChartQuery.andWhere(
        "sm.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    const movementRaw =
      await movementChartQuery
        .select(
          "DATE(sm.movement_date)",
          "date",
        )
        .addSelect(
          `
            COALESCE(
              SUM(
                CASE
                  WHEN UPPER(CAST(sm.movement_direction AS text)) = 'IN'
                  THEN sm.quantity
                  ELSE 0
                END
              ),
              0
            )
          `,
          "stock_in",
        )
        .addSelect(
          `
            COALESCE(
              SUM(
                CASE
                  WHEN UPPER(CAST(sm.movement_direction AS text)) = 'OUT'
                  THEN sm.quantity
                  ELSE 0
                END
              ),
              0
            )
          `,
          "stock_out",
        )
        .groupBy(
          "DATE(sm.movement_date)",
        )
        .orderBy(
          "DATE(sm.movement_date)",
          "ASC",
        )
        .getRawMany();

    const movement =
      movementRaw.map(
        (item: any) => ({
          label:
            item.date,

          stockIn:
            Number(
              item.stock_in ?? 0,
            ),

          stockOut:
            Number(
              item.stock_out ?? 0,
            ),
        }),
      );

    //======================================================================
    // TOP PRODUCTS
    //======================================================================

    const topProductQuery =
      this.movementRepo
        .createQueryBuilder("sm")
        .leftJoin(
          ProductEntity,
          "p",
          "p.id = sm.product_id",
        );

    this.applyMovementScope(
      topProductQuery,
      tenantId,
      unitUuid,
    );

    topProductQuery.andWhere(
      "sm.movement_date >= :fromDate",
      { fromDate },
    );

    if (warehouseId) {
      topProductQuery.andWhere(
        "sm.warehouse_id = :warehouseId",
        { warehouseId },
      );
    }

    const topProductsRaw =
      await topProductQuery
        .select(
          "sm.product_id",
          "id",
        )
        .addSelect(
          "p.name",
          "name",
        )
        .addSelect(
          `
            COALESCE(
              SUM(sm.quantity),
              0
            )
          `,
          "quantity",
        )
        .addSelect(
          `
            COALESCE(
              SUM(
                CASE
                  WHEN UPPER(CAST(sm.movement_direction AS text)) = 'IN'
                  THEN sm.quantity

                  WHEN UPPER(CAST(sm.movement_direction AS text)) = 'OUT'
                  THEN sm.quantity

                  ELSE 0
                END
              ),
              0
            )
          `,
          "movement",
        )
        .groupBy(
          "sm.product_id",
        )
        .addGroupBy(
          "p.name",
        )
        .orderBy(
          "movement",
          "DESC",
        )
        .limit(10)
        .getRawMany();

    const topProducts =
      topProductsRaw.map(
        (item: any) => ({
          id: item.id,

          name:
            item.name ??
            "Produk",

          quantity:
            Number(
              item.quantity ?? 0,
            ),

          movement:
            Number(
              item.movement ?? 0,
            ),
        }),
      );

    //======================================================================
    // INTELLIGENCE
    //======================================================================

    const fastMoving =
      topProducts
        .slice(0, 5)
        .map(
          (item) =>
            item.name,
        );

    const slowMoving =
      [...topProducts]
        .reverse()
        .slice(0, 5)
        .map(
          (item) =>
            item.name,
        );

    //======================================================================
    // RESPONSE
    //======================================================================

    return {
      summary: {
        totalProduct,
        totalVariant,
        lowStock,
        stockIn,
        stockOut,
        inventoryValue,
      },

      warehouses:
        warehouses.map(
          (item: any) => ({
            id: item.id,
            name: item.name,
          }),
        ),

      criticalItems,

      activities,

      movement,

      topProducts,

      intelligence: {
        fastMoving,
        slowMoving,
      },
    };
  }

  //========================================================================
  // FIND ONE
  //========================================================================

  async findOne(
    id: string,
  ) {
    const balance =
      await this.repo.findOne({
        where: { id },
      });

    if (!balance) {
      throw new NotFoundException(
        "Stock not found",
      );
    }

    return balance;
  }

  //========================================================================
  // FIND BY STOCK KEY
  //========================================================================

  async findByStockKey(
    tenantId: string | undefined,
    unitUuid: string | undefined,
    productId: string,
    variantId: string | undefined,
    warehouseId: string,
  ) {
    const query =
      this.repo.createQueryBuilder("sb");

    this.applyStockScope(
      query,
      tenantId,
      unitUuid,
    );

    query
      .andWhere(
        "sb.product_id = :productId",
        { productId },
      )
      .andWhere(
        "sb.warehouse_id = :warehouseId",
        { warehouseId },
      );

    if (variantId) {
      query.andWhere(
        "sb.variant_id = :variantId",
        { variantId },
      );
    } else {
      query.andWhere(
        "sb.variant_id IS NULL",
      );
    }

    return query.getOne();
  }

  //========================================================================
  // CREATE
  //========================================================================

  async create(
    dto: CreateStockBalanceDto,
  ) {
    this.validateOwnership(
      dto.tenant_id,
      dto.unit_uuid,
    );

    const qtyOnHand =
      dto.qty_on_hand ?? 0;

    const qtyReserved =
      dto.qty_reserved ?? 0;

    this.validateStockValues(
      qtyOnHand,
      qtyReserved,
    );

    const existing =
      await this.findByStockKey(
        dto.tenant_id,
        dto.unit_uuid,
        dto.product_id,
        dto.variant_id,
        dto.warehouse_id,
      );

    if (existing) {
      throw new BadRequestException(
        "Stock untuk product, variant, warehouse, dan scope tersebut sudah ada",
      );
    }

    const qtyAvailable =
      this.calculateAvailableStock(
        qtyOnHand,
        qtyReserved,
      );

    const data =
      this.repo.create({
        tenant_id:
          dto.tenant_id ?? null,

        unit_uuid:
          dto.unit_uuid ?? null,

        company_id:
          dto.company_id ?? null,

        product_id:
          dto.product_id,

        variant_id:
          dto.variant_id ?? null,

        warehouse_id:
          dto.warehouse_id,

        qty_on_hand:
          qtyOnHand,

        qty_reserved:
          qtyReserved,

        qty_available:
          qtyAvailable,
      });

    return this.repo.save(
      data,
    );
  }

  //========================================================================
  // UPDATE
  //========================================================================

  async update(
    id: string,
    dto: UpdateStockBalanceDto,
  ) {
    const balance =
      await this.repo.findOne({
        where: { id },
      });

    if (!balance) {
      throw new NotFoundException(
        "Stock not found",
      );
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : balance.tenant_id;

    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : balance.unit_uuid;

    this.validateOwnership(
      tenantId,
      unitUuid,
    );

    const productId =
      dto.product_id ??
      balance.product_id;

    const variantId =
      dto.variant_id !== undefined
        ? dto.variant_id
        : balance.variant_id;

    const warehouseId =
      dto.warehouse_id ??
      balance.warehouse_id;

    const qtyOnHand =
      dto.qty_on_hand ??
      Number(
        balance.qty_on_hand,
      );

    const qtyReserved =
      dto.qty_reserved ??
      Number(
        balance.qty_reserved,
      );

    this.validateStockValues(
      qtyOnHand,
      qtyReserved,
    );

    const qtyAvailable =
      this.calculateAvailableStock(
        qtyOnHand,
        qtyReserved,
      );

    const duplicate =
      await this.findByStockKey(
        tenantId ?? undefined,
        unitUuid ?? undefined,
        productId,
        variantId ?? undefined,
        warehouseId,
      );

    if (
      duplicate &&
      duplicate.id !== id
    ) {
      throw new BadRequestException(
        "Stock untuk product, variant, warehouse, dan scope tersebut sudah ada",
      );
    }

    Object.assign(
      balance,
      {
        tenant_id:
          tenantId ?? null,

        unit_uuid:
          unitUuid ?? null,

        company_id:
          dto.company_id !== undefined
            ? dto.company_id
            : balance.company_id,

        product_id:
          productId,

        variant_id:
          variantId ?? null,

        warehouse_id:
          warehouseId,

        qty_on_hand:
          qtyOnHand,

        qty_reserved:
          qtyReserved,

        qty_available:
          qtyAvailable,
      },
    );

    return this.repo.save(
      balance,
    );
  }

  //========================================================================
  // DELETE
  //========================================================================

  async remove(
    id: string,
  ) {
    const balance =
      await this.repo.findOne({
        where: { id },
      });

    if (!balance) {
      throw new NotFoundException(
        "Stock not found",
      );
    }

    await this.repo.delete(
      id,
    );

    return {
      success: true,
    };
  }
}
