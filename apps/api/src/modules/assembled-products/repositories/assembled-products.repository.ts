//==============================================================================================
// apps\api\src\modules\assembled-products\repositories\assembled-products.repository.ts
//==============================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

import { AssembledProductEntity } from '../entities/assembled-product.entity';

import { ProductUnitEntity } from '../../../master/master-product-units/entities/product-unit.entity';

@Injectable()
export class AssembledProductsRepository extends Repository<AssembledProductEntity> {
  constructor(
    private readonly dataSource: DataSource,
  ) {
    super(
      AssembledProductEntity,
      dataSource.createEntityManager(),
    );
  }

  //============================================================================================
  // FIND BY ID AND SCOPE
  //
  // TENANT:
  //   tenant_id = UUID
  //   unit_uuid  IS NULL
  //
  // UNIT:
  //   tenant_id IS NULL
  //   unit_uuid = UUID
  //============================================================================================

  async findByIdAndScope(
    id: string,
    tenantId?: string | null,
    unitUuid?: string | null,
  ): Promise<AssembledProductEntity | null> {
    const qb = this.createQueryBuilder('ap')
      .leftJoinAndMapMany(
        'ap.materials',
        'product_assembled_components',
        'materials',
        'materials.assembled_product_id = ap.id',
      )
      .leftJoinAndMapOne(
        'ap.costing',
        'product_assembled_cost_snapshots',
        'costing',
        'costing.assembled_product_id = ap.id',
      )
      .leftJoin(
        ProductUnitEntity,
        'pu',
        'pu.id = ap.product_unit_id',
      )
      .leftJoin(
        ProductUnitEntity,
        'ppu',
        'ppu.id = ap.pricing_unit_id',
      )
      .addSelect([
        'materials.id',
        'materials.product_id',
        'materials.variant_id',
        'materials.coefficient',
        'materials.unit_name',
        'materials.unit_price',

        'costing.id',
        'costing.total_cost',
        'costing.margin_percent',
        'costing.estimated_price',
        'costing.overhead_cost',
        'costing.labor_cost',
        'costing.profit_cost',

        'pu.name',
        'ppu.name',
      ])
      .where(
        'ap.id = :id',
        { id },
      )
      .andWhere(
        'ap.deleted_at IS NULL',
      );

    //------------------------------------------------------------------------------------------
    // TENANT SCOPE
    //------------------------------------------------------------------------------------------

    if (tenantId) {
      qb.andWhere(
        'ap.tenant_id = :tenantId',
        { tenantId },
      );

      qb.andWhere(
        'ap.unit_uuid IS NULL',
      );
    }

    //------------------------------------------------------------------------------------------
    // UNIT SCOPE
    //------------------------------------------------------------------------------------------

    if (unitUuid) {
      qb.andWhere(
        'ap.unit_uuid = :unitUuid',
        { unitUuid },
      );

      qb.andWhere(
        'ap.tenant_id IS NULL',
      );
    }

    return qb.getOne();
  }

  //============================================================================================
  // FIND BY ID AND TENANT
  //
  // Legacy compatibility method.
  //
  // TENANT ONLY:
  //   tenant_id = UUID
  //   unit_uuid  IS NULL
  //============================================================================================

  async findByIdAndTenant(
    id: string,
    tenantId: string,
  ): Promise<AssembledProductEntity | null> {
    return this.findByIdAndScope(
      id,
      tenantId,
      null,
    );
  }

  //============================================================================================
  // FIND ALL BY SCOPE
  //
  // TENANT:
  //   tenant_id NOT NULL
  //   unit_uuid  NULL
  //
  // UNIT:
  //   tenant_id NULL
  //   unit_uuid NOT NULL
  //============================================================================================

  async findAllByScope(
    filters: {
      tenantId?: string | null;
      unitUuid?: string | null;

      is_active?: boolean;
      is_published?: boolean;

      search?: string;
      product_type_id?: string;
      category_id?: string;
    },
  ): Promise<any[]> {
    const qb = this.createQueryBuilder('ap')

      .leftJoin(
        'product_assembled_components',
        'materials',
        `
          materials.assembled_product_id = ap.id
          AND materials.tenant_id IS NOT DISTINCT FROM ap.tenant_id
          AND materials.unit_uuid IS NOT DISTINCT FROM ap.unit_uuid
        `,
      )

      .leftJoin(
        'product_assembled_cost_snapshots',
        'costing',
        `
          costing.assembled_product_id = ap.id
          AND costing.tenant_id IS NOT DISTINCT FROM ap.tenant_id
          AND costing.unit_uuid IS NOT DISTINCT FROM ap.unit_uuid
        `,
      )

      .select([
        'ap.id',
        'ap.tenant_id',
        'ap.unit_uuid',
        'ap.name',
        'ap.slug',
        'ap.image_url',
        'ap.is_active',
        'ap.is_published',
        'ap.sku',
        'ap.barcode',
        'ap.short_description',
        'ap.description',
        'ap.product_category_id',
        'ap.brand_id',
        'ap.product_type_id',
        'ap.product_unit_id',
        'ap.pricing_unit_id',
        'ap.production_type',
        'ap.created_at',
        'ap.updated_at',

        'materials.id as materials_id',
        'materials.product_id as materials_product_id',
        'materials.variant_id as materials_variant_id',
        'materials.name as materials_name',
        'materials.coefficient as materials_coefficient',
        'materials.unit_name as materials_unit_name',
        'materials.unit_price as materials_unit_price',

        'costing.id as costing_id',
        'costing.total_cost as costing_total_cost',
        'costing.margin_percent as costing_margin_percent',
        'costing.estimated_price as costing_estimated_price',
        'costing.overhead_cost as costing_overhead_cost',
        'costing.labor_cost as costing_labor_cost',
        'costing.profit_cost as costing_profit_cost',
      ])
.addSelect(
  `(
    SELECT puc.name
    FROM inventory.product_units_configuration puc
    WHERE puc.id = ap.product_unit_id
  )`,
  'product_unit_name',
)

.addSelect(
  `(
    SELECT puc.symbol
    FROM inventory.product_units_configuration puc
    WHERE puc.id = ap.product_unit_id
  )`,
  'product_unit_symbol',
)

.addSelect(
  `(
    SELECT puc.name
    FROM inventory.product_units_configuration puc
    WHERE puc.id = ap.pricing_unit_id
  )`,
  'pricing_unit_name',
)

.addSelect(
  `(
    SELECT puc.symbol
    FROM inventory.product_units_configuration puc
    WHERE puc.id = ap.pricing_unit_id
  )`,
  'pricing_unit_symbol',
)
      .where(
        'ap.deleted_at IS NULL',
      );

    //==========================================================================================
    // TENANT SCOPE
    //==========================================================================================

    if (filters.tenantId) {
      qb.andWhere(
        'ap.tenant_id = :tenantId',
        {
          tenantId: filters.tenantId,
        },
      );

      qb.andWhere(
        'ap.unit_uuid IS NULL',
      );
    }

    //==========================================================================================
    // UNIT SCOPE
    //==========================================================================================

    if (filters.unitUuid) {
      qb.andWhere(
        'ap.unit_uuid = :unitUuid',
        {
          unitUuid: filters.unitUuid,
        },
      );

      qb.andWhere(
        'ap.tenant_id IS NULL',
      );
    }

    //==========================================================================================
    // FILTER
    //==========================================================================================

    if (
      filters.is_active !== undefined
    ) {
      qb.andWhere(
        'ap.is_active = :isActive',
        {
          isActive: filters.is_active,
        },
      );
    }

    if (
      filters.is_published !== undefined
    ) {
      qb.andWhere(
        'ap.is_published = :isPublished',
        {
          isPublished: filters.is_published,
        },
      );
    }

    if (
      filters.product_type_id
    ) {
      qb.andWhere(
        'ap.product_type_id = :typeId',
        {
          typeId: filters.product_type_id,
        },
      );
    }

    if (
      filters.category_id
    ) {
      qb.andWhere(
        'ap.product_category_id = :categoryId',
        {
          categoryId: filters.category_id,
        },
      );
    }

    if (filters.search) {
      qb.andWhere(
        'LOWER(ap.name) LIKE LOWER(:search)',
        {
          search: `%${filters.search}%`,
        },
      );
    }

    return qb
      .orderBy(
        'ap.created_at',
        'DESC',
      )
      .getRawMany();
  }

  //============================================================================================
  // HARD DELETE BY SCOPE
  //
  // TENANT:
  //   tenant_id = UUID
  //   unit_uuid  IS NULL
  //
  // UNIT:
  //   tenant_id IS NULL
  //   unit_uuid = UUID
  //============================================================================================

  async hardDeleteByScope(
    id: string,
    tenantId?: string | null,
    unitUuid?: string | null,
  ) {
    const qb = this.createQueryBuilder()
      .delete()
      .from(AssembledProductEntity)
      .where(
        'id = :id',
        { id },
      );

    //------------------------------------------------------------------------------------------
    // TENANT SCOPE
    //------------------------------------------------------------------------------------------

    if (tenantId) {
      qb.andWhere(
        'tenant_id = :tenantId',
        { tenantId },
      );

      qb.andWhere(
        'unit_uuid IS NULL',
      );
    }

    //------------------------------------------------------------------------------------------
    // UNIT SCOPE
    //------------------------------------------------------------------------------------------

    if (unitUuid) {
      qb.andWhere(
        'unit_uuid = :unitUuid',
        { unitUuid },
      );

      qb.andWhere(
        'tenant_id IS NULL',
      );
    }

    return qb.execute();
  }

  //============================================================================================
  // LEGACY HARD DELETE
  //
  // TENANT ONLY
  //============================================================================================

  async hardDelete(
    id: string,
    tenantId: string,
  ) {
    return this.hardDeleteByScope(
      id,
      tenantId,
      null,
    );
  }
}
