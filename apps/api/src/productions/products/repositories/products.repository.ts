//===========================================================================
// apps\api\src\productions\products\repositories\products.repository.ts
//===========================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class ProductsRepository extends Repository<ProductEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(ProductEntity, dataSource.createEntityManager());
  }

  /* =========================
   * FIND ONE BY SCOPE
   * ========================= */
  async findByIdAndScope(
    id: string,
    scope: {
      tenant_id?: string;
      unit_uuid?: string;
    },
  ): Promise<ProductEntity | null> {
    const qb = this.createQueryBuilder('p')
      .leftJoinAndSelect(
        'p.variants',
        'v',
        'v.is_active = true',
      )
      .leftJoinAndSelect(
        'p.base_unit',
        'base_unit',
      )
      .leftJoinAndSelect(
        'p.showcase',
        'showcase',
      )      
      .leftJoin(
        qb =>
          qb
            .from(
              'inventory.inventory_stocks',
              's',
            )
            .select(
              's.product_id',
              'product_id',
            )
            .addSelect(
              'SUM(s.qty_available)',
              'qty',
            )
            .groupBy('s.product_id'),
        's',
        's.product_id = p.id',
      )
      .addSelect(
        'COALESCE(MAX(s.qty), 0)',
        'total_stock',
      )
      .where('p.id = :id', { id });

    if (scope.unit_uuid) {
      qb.andWhere(
        'p.unit_uuid = :unitUuid',
        {
          unitUuid: scope.unit_uuid,
        },
      );
      qb.andWhere(
        'p.tenant_id IS NULL',
      );
    } else {
      qb.andWhere(
        'p.tenant_id = :tenantId',
        {
          tenantId: scope.tenant_id,
        },
      );
      qb.andWhere(
        'p.unit_uuid IS NULL',
      );
    }

    return qb
      .groupBy('p.id')
      .addGroupBy('v.id')
      .addGroupBy('base_unit.id')
      .addGroupBy('showcase.id')
      .getOne();
  }

  /* =========================
   * FIND ALL BY SCOPE
   * ========================= */
  async findAllByScope(
    tenantId: string,
    filters?: {
      is_active?: boolean;
      is_published?: boolean;
      search?: string;
      product_type_id?: string;
      category_id?: string;
      unit_uuid?: string;
    },
  ): Promise<ProductEntity[]> {
    const qb = this.createQueryBuilder('p')
      .leftJoinAndSelect(
        'p.variants',
        'v',
        'v.is_active = true',
      )
      .leftJoinAndSelect(
        'p.base_unit',
        'base_unit',
      )
      .leftJoinAndSelect(
        'p.showcase',
        'showcase',
      )      

      /* ================= TOTAL STOCK ================= */
      .leftJoin(
        qb =>
          qb
            .from(
              'inventory.inventory_stocks',
              's',
            )
            .select(
              's.product_id',
              'product_id',
            )
            .addSelect(
              'SUM(s.qty_available)',
              'qty',
            )
            .groupBy('s.product_id'),
        's',
        's.product_id = p.id',
      )
      .addSelect(
        'COALESCE(MAX(s.qty), 0)',
        'total_stock',
      )

      /* ================= STOCK PER WAREHOUSE ================= */
      .leftJoin(
        qb =>
          qb
            .from(
              'inventory.inventory_stocks',
              'sw',
            )
            .select([
              'sw.product_id AS product_id',
              'sw.warehouse_id AS warehouse_id',
              'sw.qty_available AS qty',
            ]),
        'sw',
        'sw.product_id = p.id',
      )
      .leftJoin(
        qb =>
          qb
            .from(
              'inventory.inventory_warehouses',
              'w',
            )
            .select([
              'w.id AS id',
              'w.name AS name',
            ]),
        'w',
        'w.id = sw.warehouse_id',
      )
      .addSelect(
        `
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'warehouse_id', w.id,
            'warehouse_name', w.name,
            'qty', sw.qty
          )
        )
        FILTER (WHERE w.id IS NOT NULL)
        `,
        'stock_per_warehouse',
      );

    /* ================= SCOPE ================= */

    if (filters?.unit_uuid) {
      qb.where(
        'p.unit_uuid = :unitUuid',
        {
          unitUuid: filters.unit_uuid,
        },
      );

      qb.andWhere(
        'p.tenant_id IS NULL',
      );
    } else {
      qb.where(
        'p.tenant_id = :tenantId',
        { tenantId },
      );

      qb.andWhere(
        'p.unit_uuid IS NULL',
      );
    }

    /* ================= FILTER ================= */

    if (
      filters?.is_active !== undefined
    ) {
      qb.andWhere(
        'p.is_active = :isActive',
        {
          isActive:
            filters.is_active,
        },
      );
    }

    if (
      filters?.is_published !== undefined
    ) {
      qb.andWhere(
        'p.is_published = :isPublished',
        {
          isPublished:
            filters.is_published,
        },
      );
    }

    if (filters?.product_type_id) {
      qb.andWhere(
        'p.product_type_id = :typeId',
        {
          typeId:
            filters.product_type_id,
        },
      );
    }

    if (filters?.category_id) {
      qb.andWhere(
        'p.product_category_id = :categoryId',
        {
          categoryId:
            filters.category_id,
        },
      );
    }

    if (filters?.search) {
      qb.andWhere(
        `
        (
          p.name ILIKE :search
          OR p.sku ILIKE :search
        )
        `,
        {
          search:
            `%${filters.search}%`,
        },
      );
    }

    /* ================= GROUPING ================= */

    qb.groupBy('p.id')
      .addGroupBy('v.id')
      .addGroupBy('base_unit.id')
      .addGroupBy('showcase.id');

    /* ================= ORDER ================= */

    qb.orderBy(
      'p.created_at',
      'DESC',
    )
      .addOrderBy(
        'v.variant_kind',
        'ASC',
      )
      .addOrderBy(
        'v.created_at',
        'ASC',
      );

    const {
      entities,
      raw,
    } = await qb.getRawAndEntities();

    return entities.map(
      (item, index) => ({
        ...item,

        total_stock: Number(
          raw[index]?.total_stock || 0,
        ),

        stock_per_warehouse:
          raw[index]
            ?.stock_per_warehouse
            ? JSON.parse(
                raw[index]
                  .stock_per_warehouse,
              )
            : [],
      }),
    );
  }

  /* =========================
   * EXIST CHECK SKU BY SCOPE
   * ========================= */
  async isSkuExists(
    sku: string,
    scope: {
      tenant_id?: string;
      unit_uuid?: string;
    },
    excludeId?: string,
  ): Promise<boolean> {
    const qb =
      this.createQueryBuilder('p')
        .where(
          'p.sku = :sku',
          { sku },
        );

    if (scope.unit_uuid) {
      qb.andWhere(
        'p.unit_uuid = :unitUuid',
        {
          unitUuid:
            scope.unit_uuid,
        },
      );

      qb.andWhere(
        'p.tenant_id IS NULL',
      );
    } else {
      qb.andWhere(
        'p.tenant_id = :tenantId',
        {
          tenantId:
            scope.tenant_id,
        },
      );

      qb.andWhere(
        'p.unit_uuid IS NULL',
      );
    }

    if (excludeId) {
      qb.andWhere(
        'p.id != :excludeId',
        {
          excludeId,
        },
      );
    }

    const count =
      await qb.getCount();

    return count > 0;
  }
}