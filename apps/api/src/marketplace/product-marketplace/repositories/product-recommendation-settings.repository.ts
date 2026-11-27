//=====================================================================================================
// apps\api\src\marketplace\product-marketplace\repositories\product-recommendation-settings.repository.ts
//=====================================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ProductRecommendationSettingsEntity } from '../entities/product-recommendation-settings.entity';

@Injectable()
export class ProductRecommendationSettingsRepository extends Repository<ProductRecommendationSettingsEntity> {
  constructor(dataSource: DataSource) {
    super(
      ProductRecommendationSettingsEntity,
      dataSource.createEntityManager(),
    );
  }

  async findActive() {
    return this.find({
      where: {
        is_active: true,
      },
      order: {
        sort_order: 'ASC',
        created_at: 'DESC',
      },
    });
  }

  async findByCode(code: string) {
    return this.findOne({
      where: {
        code,
      },
    });
  }
}
