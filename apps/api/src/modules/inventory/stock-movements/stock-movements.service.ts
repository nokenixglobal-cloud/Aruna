//==========================================================================
// apps/api/src/modules/inventory/stock-movements/stock-movements.service.ts
//==========================================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { ProductEntity } from '../../../productions/products/entities/product.entity';
import { ProductVariantEntity } from '../../../productions/products/entities/product-variant.entity';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { QueryStockHistoryDto } from '../stock-history/dto/query-stock-history.dto';
import { UpdateStockMovementDto } from './dto/update-stock-movement.dto';
import { StockMovement } from './entities/stock-movement.entity';

@Injectable()
export class StockMovementsService {
  constructor(
    @InjectRepository(StockMovement)
    private readonly repo: Repository<StockMovement>,
  ) {}

  private validateOwnership(
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const isTenant = !!tenantId;
    const isUnit = !!unitUuid;

    if (isTenant === isUnit) {
      throw new BadRequestException(
        'Stock movement harus memiliki TENANT atau UNIT',
      );
    }
  }

  private resolveHistoryScope(
    query: QueryStockHistoryDto,
    user: any,
  ) {
    const requestedTenant = query.tenant_id ?? null;
    const requestedUnit = query.unit_uuid ?? null;

    if (requestedTenant && requestedUnit) {
      throw new BadRequestException(
        'Gunakan salah satu scope: tenant_id atau unit_uuid.',
      );
    }

    const tenantId =
      requestedTenant ?? user?.tenant_id ?? null;
    const unitUuid =
      requestedUnit ?? user?.unit_uuid ?? null;

    this.validateOwnership(tenantId, unitUuid);

    if (
      requestedTenant &&
      user?.tenant_id &&
      String(requestedTenant) !== String(user.tenant_id)
    ) {
      throw new BadRequestException(
        'tenant_id tidak sesuai dengan user.',
      );
    }

    if (
      requestedUnit &&
      user?.unit_uuid &&
      String(requestedUnit) !== String(user.unit_uuid)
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

  private buildHistoryQuery(
    query: QueryStockHistoryDto,
    user: any,
  ): SelectQueryBuilder<StockMovement> {
    const scope = this.resolveHistoryScope(query, user);

    const qb = this.repo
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
        (subQuery) =>
          subQuery
            .select(
              'warehouse_source.id',
              'id',
            )
            .addSelect(
              'warehouse_source.name',
              'name',
            )
            .from(
              'inventory.inventory_warehouses',
              'warehouse_source',
            ),
        'warehouse',
        'warehouse.id = sm.warehouse_id',
      );

    if (scope.tenantId) {
      qb.where('sm.tenant_id = :tenantId', {
        tenantId: scope.tenantId,
      }).andWhere('sm.unit_uuid IS NULL');
    } else {
      qb.where('sm.unit_uuid = :unitUuid', {
        unitUuid: scope.unitUuid,
      }).andWhere('sm.tenant_id IS NULL');
    }

    if (query.warehouse_id) {
      qb.andWhere('sm.warehouse_id = :warehouseId', {
        warehouseId: query.warehouse_id,
      });
    }

    if (query.product_id) {
      qb.andWhere('sm.product_id = :productId', {
        productId: query.product_id,
      });
    }

    if (query.variant_id) {
      qb.andWhere('sm.variant_id = :variantId', {
        variantId: query.variant_id,
      });
    }

    if (query.date_from) {
      qb.andWhere(
        'sm.movement_date >= CAST(:dateFrom AS date)',
        { dateFrom: query.date_from },
      );
    }

    if (query.date_to) {
      qb.andWhere(
        "sm.movement_date < CAST(:dateTo AS date) + INTERVAL '1 day'",
        { dateTo: query.date_to },
      );
    }

    const search = query.search?.trim();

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
        { search: `%${search}%` },
      );
    }

    return qb;
  }

  async findHistory(
    query: QueryStockHistoryDto,
    user: any,
  ) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(
      100,
      Math.max(1, Number(query.limit ?? 20)),
    );
    const offset = (page - 1) * limit;

    const baseQuery = this.buildHistoryQuery(query, user);

    const summaryRaw = await baseQuery
      .clone()
      .select('COUNT(sm.id)', 'total_movements')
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

    const dataQuery = baseQuery.clone();

    if (query.source) {
      dataQuery.andWhere('sm.source = :source', {
        source: query.source,
      });
    }

    const total = await dataQuery.clone().getCount();

    const rows = await dataQuery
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
      .addOrderBy('sm.created_at', 'DESC')
      .take(limit)
      .skip(offset)
      .getRawMany();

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
          summaryRaw?.total_movements ?? 0,
        ),
        stock_in_qty: Number(summaryRaw?.stock_in_qty ?? 0),
        stock_out_qty: Number(summaryRaw?.stock_out_qty ?? 0),
        stock_opname_qty: Number(
          summaryRaw?.stock_opname_qty ?? 0,
        ),
      },
      meta: {
        page,
        limit,
        total,
        total_pages:
          total > 0 ? Math.ceil(total / limit) : 0,
      },
    };
  }

  async findAll(
    tenantId?: string,
    unitUuid?: string,
    warehouseId?: string,
  ) {
    this.validateOwnership(tenantId, unitUuid);

    const query = this.repo
      .createQueryBuilder('sm')
      .where(
        tenantId
          ? 'sm.tenant_id = :tenantId'
          : 'sm.unit_uuid = :unitUuid',
        tenantId ? { tenantId } : { unitUuid },
      );

    if (tenantId) {
      query.andWhere('sm.unit_uuid IS NULL');
    } else {
      query.andWhere('sm.tenant_id IS NULL');
    }

    if (warehouseId) {
      query.andWhere('sm.warehouse_id = :warehouseId', {
        warehouseId,
      });
    }

    return query
      .orderBy('sm.movement_date', 'DESC')
      .getMany();
  }

  async findOne(id: string) {
    const movement = await this.repo.findOne({
      where: { id },
    });

    if (!movement) {
      throw new NotFoundException('Stock movement not found');
    }

    return movement;
  }

  async create(dto: CreateStockMovementDto) {
    this.validateOwnership(dto.tenant_id, dto.unit_uuid);

    if (dto.quantity === undefined || dto.quantity <= 0) {
      throw new BadRequestException(
        'Quantity harus lebih besar dari 0',
      );
    }

    const data = this.repo.create({
      tenant_id: dto.tenant_id ?? null,
      unit_uuid: dto.unit_uuid ?? null,
      product_id: dto.product_id,
      variant_id: dto.variant_id ?? null,
      warehouse_id: dto.warehouse_id ?? null,
      movement_type:
        dto.movement_type ?? dto.movement_direction,
      quantity: dto.quantity,
      movement_direction: dto.movement_direction,
      movement_reason: dto.movement_reason,
      qty_before: dto.qty_before ?? 0,
      qty_after: dto.qty_after ?? 0,
      cost_price: dto.cost_price ?? null,
      cost_per_unit: dto.cost_per_unit ?? null,
      total_cost: dto.total_cost ?? null,
      source: dto.source ?? null,
      reference_id: dto.reference_id ?? null,
      reference_type: dto.reference_type ?? null,
      notes: dto.notes ?? null,
      created_by: dto.created_by ?? null,
    });

    return this.repo.save(data);
  }

  async update(
    id: string,
    dto: UpdateStockMovementDto,
  ) {
    const movement = await this.repo.findOne({
      where: { id },
    });

    if (!movement) {
      throw new NotFoundException('Stock movement not found');
    }

    const tenantId =
      dto.tenant_id !== undefined
        ? dto.tenant_id
        : movement.tenant_id;
    const unitUuid =
      dto.unit_uuid !== undefined
        ? dto.unit_uuid
        : movement.unit_uuid;

    this.validateOwnership(tenantId, unitUuid);

    if (dto.quantity !== undefined && dto.quantity <= 0) {
      throw new BadRequestException(
        'Quantity harus lebih besar dari 0',
      );
    }

    Object.assign(movement, {
      ...dto,
      tenant_id: tenantId ?? null,
      unit_uuid: unitUuid ?? null,
      variant_id:
        dto.variant_id !== undefined
          ? dto.variant_id
          : movement.variant_id,
      warehouse_id:
        dto.warehouse_id !== undefined
          ? dto.warehouse_id
          : movement.warehouse_id,
      qty_before:
        dto.qty_before !== undefined
          ? dto.qty_before
          : movement.qty_before,
      qty_after:
        dto.qty_after !== undefined
          ? dto.qty_after
          : movement.qty_after,
      cost_price:
        dto.cost_price !== undefined
          ? dto.cost_price
          : movement.cost_price,
      cost_per_unit:
        dto.cost_per_unit !== undefined
          ? dto.cost_per_unit
          : movement.cost_per_unit,
      total_cost:
        dto.total_cost !== undefined
          ? dto.total_cost
          : movement.total_cost,
      source:
        dto.source !== undefined
          ? dto.source
          : movement.source,
      reference_id:
        dto.reference_id !== undefined
          ? dto.reference_id
          : movement.reference_id,
      reference_type:
        dto.reference_type !== undefined
          ? dto.reference_type
          : movement.reference_type,
      notes:
        dto.notes !== undefined
          ? dto.notes
          : movement.notes,
      created_by:
        dto.created_by !== undefined
          ? dto.created_by
          : movement.created_by,
    });

    return this.repo.save(movement);
  }

  async remove(id: string) {
    const movement = await this.repo.findOne({
      where: { id },
    });

    if (!movement) {
      throw new NotFoundException('Stock movement not found');
    }

    await this.repo.delete(id);

    return {
      success: true,
    };
  }
}
