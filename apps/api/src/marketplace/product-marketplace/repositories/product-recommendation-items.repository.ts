//=====================================================================================================
// apps\api\src\marketplace\product-marketplace\repositories\product-recommendation-items.repository.ts
//=====================================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ProductRecommendationItemsEntity } from '../entities/product-recommendation-items.entity';

@Injectable()
export class ProductRecommendationItemsRepository extends Repository<ProductRecommendationItemsEntity> {
  constructor(dataSource: DataSource) {
    super(
      ProductRecommendationItemsEntity,
      dataSource.createEntityManager(),
    );
  }

  async findActiveBySettingId(recommendationSettingId: string) {
    return this.find({
      where: {
        recommendation_setting_id: recommendationSettingId,
        is_active: true,
      },
      order: {
        sort_order: 'ASC',
        created_at: 'DESC',
      },
    });
  }

  async findBySettingId(recommendationSettingId: string) {
    return this.find({
      where: {
        recommendation_setting_id: recommendationSettingId,
      },
      order: {
        sort_order: 'ASC',
        created_at: 'DESC',
      },
    });
  }
}