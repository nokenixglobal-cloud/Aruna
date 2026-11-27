//=====================================================================================
// apps\api\src\marketplace\product-marketplace\repositories\product-view.repository.ts
//=====================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

import { ProductViewEntity } from '../entities/product-view.entity';

@Injectable()
export class ProductViewRepository extends Repository<ProductViewEntity> {
  constructor(dataSource: DataSource) {
    super(
      ProductViewEntity,
      dataSource.createEntityManager(),
    );
  }

  async createView(data: Partial<ProductViewEntity>) {
    const view = this.create(data);

    return this.save(view);
  }

  async countProductViews(
    productId: string,
    productSource: 'PRODUCT' | 'ASSEMBLED',
  ) {
    return this.count({
      where: {
        product_id: productId,
        product_source: productSource,
      },
    });
  }
}