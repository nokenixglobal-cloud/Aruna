//==============================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\repositories\assembled-product.repository.ts
//==============================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssembledProductEntity } from '../entities/assembled-product.entity';
import { ProductUnitConfigurationEntity } 
from '../../../marketplace/product-unit-configuration/entities/product-unit-configuration.entity';

import { ProductUnitEntity } 
from '../../../marketplace/product-units/entities/product-unit.entity';

@Injectable()
export class AssembledProductsRepository extends Repository<AssembledProductEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(
      AssembledProductEntity,
      dataSource.createEntityManager(),
    );
  }

  /* ================= FIND BY ID ================= */
  async findByIdAndTenant(
    id: string,
    tenantId: string,
    unitUuid?: string,
  ): Promise<any> {
      const qb = this.createQueryBuilder('ap')
        .select([
          'ap.id',
          'ap.name',
          'ap.image_url',
          'ap.is_active',
          'ap.is_published',
          'ap.sku',
          'ap.barcode',
          'ap.short_description',
          'ap.description',
          'ap.product_category_id',
          'ap.product_type_id',
          'ap.product_unit_id',
          'ap.pricing_unit_id',
          'ap.unit_uuid',
        ])    

      .leftJoin(
        'product_assembled_components',
        'materials',
        'materials.assembled_product_id = ap.id',
      )
      .leftJoin(
        'product_assembled_cost_snapshots',
        'costing',
        'costing.assembled_product_id = ap.id',
      )

      .leftJoin(
        ProductUnitEntity,
        'pu',
        'pu.id = ap.product_unit_id'
      )

      .leftJoin(
        ProductUnitEntity,
        'ppu',
        'ppu.id = ap.pricing_unit_id'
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
        'pu.name as product_unit_name',
        'ppu.name as pricing_unit_name'
      ])

      // FILTER
      .where('ap.id = :id', { id })
      .andWhere('ap.tenant_id = :tenantId', { tenantId })
      .andWhere('ap.deleted_at IS NULL');

    if (unitUuid) {
      qb.andWhere('ap.unit_uuid = :unitUuid', { unitUuid });
    }

    return qb.getOne();
  }

  /* ================= FIND ALL ================= */
  async findAllByTenant(
    tenantId: string,
    filters?: {
      is_active?: boolean;
      is_published?: boolean;
      search?: string;
      product_type_id?: string;
      category_id?: string;
      unit_uuid?: string;
    },
  ): Promise<any[]> {
    const qb = this.createQueryBuilder('ap')

      // 🔥 MANUAL JOIN
      .leftJoin(
        'product_assembled_components',
        'materials',
        'materials.assembled_product_id = ap.id',
      )
      .leftJoin(
        'product_assembled_cost_snapshots',
        'costing',
        'costing.assembled_product_id = ap.id',
      )

      .leftJoin(
        ProductUnitEntity,
        'pu',
        'pu.id = ap.product_unit_id'
      )

      .leftJoin(
        ProductUnitEntity,
        'ppu',
        'ppu.id = ap.pricing_unit_id'
      )

      // 🔥 SELECT FIELD
      .addSelect([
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

        'pu.name as unit_name',
        'ppu.name as pricing_unit_name',
      ])

      // BASE FILTER
      .where('ap.tenant_id = :tenantId', { tenantId })
      .andWhere('ap.deleted_at IS NULL');

    if (filters?.unit_uuid) {
      qb.andWhere('ap.unit_uuid = :unitUuid', {
        unitUuid: filters.unit_uuid,
      });
    }

    if (filters?.is_active !== undefined) {
      qb.andWhere('ap.is_active = :isActive', {
        isActive: filters.is_active,
      });
    }

    if (filters?.is_published !== undefined) {
      qb.andWhere('ap.is_published = :isPublished', {
        isPublished: filters.is_published,
      });
    }

    if (filters?.product_type_id) {
      qb.andWhere('ap.product_type_id = :typeId', {
        typeId: filters.product_type_id,
      });
    }

    if (filters?.category_id) {
      qb.andWhere('ap.product_category_id = :categoryId', {
        categoryId: filters.category_id,
      });
    }

    if (filters?.search) {
      qb.andWhere('LOWER(ap.name) LIKE LOWER(:search)', {
        search: `%${filters.search}%`,
      });
    }

    return qb
      .orderBy('ap.created_at', 'DESC')
      .getRawMany();
  }

  /* ================= HARD DELETE ================= */
  async hardDelete(
    id: string,
    tenantId: string,
  ) {
    return this.createQueryBuilder()
      .delete()
      .from(AssembledProductEntity)
      .where('id = :id', { id })
      .andWhere('tenant_id = :tenantId', { tenantId })
      .execute();
  }
}