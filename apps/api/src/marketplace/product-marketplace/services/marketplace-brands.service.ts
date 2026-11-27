//===================================================================================
//apps\api\src\marketplace\product-marketplace\services\marketplace-brands.service.ts
//===================================================================================


import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductEntity } from '../../../productions/products/entities/product.entity';
import { BrandConfigurationEntity } from '../../../productions/brand-configuration/entities/brand-configuration.entity';

export interface MarketplaceBrand {
  id: string;
  name: string;
  logo_url: string | null;
}

@Injectable()
export class MarketplaceBrandsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,

    @InjectRepository(BrandConfigurationEntity)
    private readonly brandConfigurationRepo: Repository<BrandConfigurationEntity>,
  ) {}

  async findPublicBrands(): Promise<MarketplaceBrand[]> {
    const rows = await this.productRepo
      .createQueryBuilder('product')
      .innerJoin(
        BrandConfigurationEntity,
        'brand',
        `
          brand.id = product.brand_id
          AND brand.is_active = true
          AND (
            (
              product.tenant_id IS NOT NULL
              AND product.unit_uuid IS NULL
              AND brand.tenant_id = product.tenant_id
              AND brand.unit_uuid IS NULL
            )
            OR
            (
              product.unit_uuid IS NOT NULL
              AND product.tenant_id IS NULL
              AND brand.unit_uuid = product.unit_uuid
              AND brand.tenant_id IS NULL
            )
          )
        `,
      )
      .select('brand.id', 'id')
      .addSelect('brand.name', 'name')
      .addSelect('NULL::text', 'logo_url')
      .where('product.is_active = :active', { active: true })
      .andWhere('product.is_published = :published', {
        published: true,
      })
      .andWhere('product.deleted_at IS NULL')
      .andWhere('product.brand_id IS NOT NULL')
      .distinct(true)
      .orderBy('brand.name', 'ASC')
      .getRawMany<MarketplaceBrand>();

    return rows;
  }
}
