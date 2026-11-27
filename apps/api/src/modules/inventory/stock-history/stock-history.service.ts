//=======================================================================
// apps/api/src/modules/inventory/stock-history/stock-history.service.ts
//=======================================================================

import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  SelectQueryBuilder,
} from 'typeorm';

import { ProductEntity } from '../../../productions/products/entities/product.entity';
import { ProductVariantEntity } from '../../../productions/products/entities/product-variant.entity';
import { StockMovement } from '../stock-movements/entities/stock-movement.entity';
import { QueryStockHistoryDto } from './dto/query-stock-history.dto';

@Injectable()
export class StockHistoryService {
  constructor(
    @InjectRepository(StockMovement)
    private readonly stockMovementRepo: Repository<StockMovement>,
  ) {}

  private resolveScope(
    query: QueryStockHistoryDto,
    user: any,
  ) {
    const requestedTenant =
      query.tenant_id ?? null;

    const requestedUnit =
      query.unit_uuid ?? null;

    if (
      requestedTenant &&
      requestedUnit
    ) {
      throw new BadRequestException(
        'Gunakan salah satu scope: tenant_id atau unit_uuid.',
      );
    }

    const tenantId =
      requestedTenant ??
      user?.tenant_id ??
      null;

    const unitUuid =
      requestedUnit ??
      user?.unit_uuid ??
      null;

    const hasTenant = !!tenantId;
    const hasUnit = !!unitUuid;

    if (hasTenant === hasUnit) {
      throw new BadRequestException(
        'Scope harus memiliki tepat satu: tenant_id atau unit_uuid.',
      );
    }

    if (
      requestedTenant &&
      user?.tenant_id &&
      String(requestedTenant) !==
        String(user.tenant_id)
    ) {
      throw new BadRequestException(
        'tenant_id tidak sesuai dengan user.',
      );
    }

    if (
      requestedUnit &&
      user?.unit_uuid &&
      String(requestedUnit) !==
        String(user.unit_uuid)
    ) {
      throw new BadRequestException(
        'unit_uuid tidak sesuai dengan user.',
      );
    }

    return {
      tenantId,
      unitUuid,
    };
  }

  private buildBaseQuery(
    query: QueryStockHistoryDto,
    user: any,
  ): SelectQueryBuilder<StockMovement> {
    const scope = this.resolveScope(
      query,
      user,
    );

    const qb =
      this.stockMovementRepo
        .createQueryBuilder('sm')
        .leftJoin(
          ProductEntity,
          'product',
          'product.id = sm.product_id',
        )
        .leftJoin(
          ProductVariantEntity,
          'variant',
          'variant.id = sm.variant_id',
        )
        .leftJoin(
          'inventory.inventory_warehouses',
          'warehouse',
          'warehouse.id = sm.warehouse_id',
        );

    if (scope.tenantId) {
      qb.where(
        'sm.tenant_id = :tenantId',
        {
          tenantId:
            scope.tenantId,
        },
      ).andWhere(
        'sm.unit_uuid IS NULL',
      );
    } else {
      qb.where(
        'sm.unit_uuid = :unitUuid',
        {
          unitUuid:
            scope.unitUuid,
        },
      ).andWhere(
        'sm.tenant_id IS NULL',
      );
    }

    if (query.warehouse_id) {
      qb.andWhere(
        'sm.warehouse_id = :warehouseId',
        {
          warehouseId:
            query.warehouse_id,
        },
      );
    }

    if (query.product_id) {
      qb.andWhere(
        'sm.product_id = :productId',
        {
          productId:
            query.product_id,
        },
      );
    }

    if (query.variant_id) {
      qb.andWhere(
        'sm.variant_id = :variantId',
        {
          variantId:
            query.variant_id,
        },
      );
    }

    if (query.date_from) {
      qb.andWhere(
        'sm.movement_date >= CAST(:dateFrom AS date)',
        {
          dateFrom:
            query.date_from,
        },
      );
    }

    if (query.date_to) {
      qb.andWhere(
        "sm.movement_date < CAST(:dateTo AS date) + INTERVAL '1 day'",
        {
          dateTo:
            query.date_to,
        },
      );
    }

    const search =
      query.search?.trim();

    if (search) {
      qb.andWhere(
        `
        (
          product.name ILIKE :search
          OR variant.name ILIKE :search
          OR sm.movement_reason ILIKE :search
          OR sm.notes ILIKE :search
          OR CAST(sm.reference_id AS TEXT) ILIKE :search
        )
        `,
        {
          search: `%${search}%`,
        },
      );
    }

    return qb;
  }

  async findAll(
    query: QueryStockHistoryDto,
    user: any,
  ) {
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

    const baseQuery =
      this.buildBaseQuery(
        query,
        user,
      );

    const summaryRaw =
      await baseQuery
        .clone()
        .select(
          'COUNT(sm.id)',
          'total_movements',
        )
        .addSelect(
          `COALESCE(SUM(CASE WHEN sm.source = 'STOCK_IN' THEN sm.quantity ELSE 0 END), 0)`,
          'stock_in_qty',
        )
        .addSelect(
          `COALESCE(SUM(CASE WHEN sm.source = 'STOCK_OUT' THEN sm.quantity ELSE 0 END), 0)`,
          'stock_out_qty',
        )
        .addSelect(
          `COALESCE(SUM(CASE WHEN sm.source = 'STOCK_OPNAME' THEN sm.quantity ELSE 0 END), 0)`,
          'stock_opname_qty',
        )
        .getRawOne();

    const dataQuery =
      baseQuery.clone();

    if (query.source) {
      dataQuery.andWhere(
        'sm.source = :source',
        {
          source:
            query.source,
        },
      );
    }

    const total =
      await dataQuery
        .clone()
        .getCount();

    const rowsQuery = dataQuery
      .select([
        'sm.id AS id',
        'sm.tenant_id AS tenant_id',
        'sm.unit_uuid AS unit_uuid',
        'sm.product_id AS product_id',
        'sm.variant_id AS variant_id',
        'sm.warehouse_id AS warehouse_id',
        'sm.movement_type AS movement_type',
        'sm.quantity AS quantity',
        'sm.movement_direction AS movement_direction',
        'sm.movement_reason AS movement_reason',
        'sm.qty_before AS qty_before',
        'sm.qty_after AS qty_after',
        'sm.source AS source',
        'sm.reference_id AS reference_id',
        'sm.reference_type AS reference_type',
        'sm.notes AS notes',
        'sm.created_by AS created_by',
        'sm.movement_date AS movement_date',
        'sm.created_at AS created_at',
        'product.name AS product_name',
        'variant.name AS variant_name',
        'warehouse.name AS warehouse_name',
      ])
      .orderBy('sm.movement_date', 'DESC')
      .addOrderBy('sm.created_at', 'DESC');

    const [rowsSql, rowsParams] =
      rowsQuery.getQueryAndParameters();

    const rows =
      await this.stockMovementRepo.manager.query(
        `
          SELECT *
          FROM (${rowsSql}) AS stock_history_page
          ORDER BY movement_date DESC, created_at DESC
          LIMIT $${rowsParams.length + 1}
          OFFSET $${rowsParams.length + 2}
        `,
        [...rowsParams, limit, offset],
      );

    const data = rows.map((row) => ({
      ...row,
      quantity: Number(row.quantity ?? 0),
      qty_before: Number(row.qty_before ?? 0),
      qty_after: Number(row.qty_after ?? 0),
    }));

    return {
      success: true,
      data,
      summary: {
        total_movements: Number(
          summaryRaw?.total_movements ??
            0,
        ),
        stock_in_qty: Number(
          summaryRaw?.stock_in_qty ??
            0,
        ),
        stock_out_qty: Number(
          summaryRaw?.stock_out_qty ??
            0,
        ),
        stock_opname_qty: Number(
          summaryRaw?.stock_opname_qty ??
            0,
        ),
      },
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
}
