//===================================================================================
// D:\aruna\apps\api\src\modules\products\repositories\product-variants.repository.ts
//===================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ProductVariantEntity } from '../entities/product-variant.entity';

@Injectable()
export class ProductVariantsRepository extends Repository<ProductVariantEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(ProductVariantEntity, dataSource.createEntityManager());
  }

  /* ================= FIND ================= */

  async findByProduct(
    productId: string,
  ): Promise<ProductVariantEntity[]> {
    return this.find({
      where: {
        product_id: productId,
        is_active: true,
      },
      order: {
        variant_kind: 'ASC',
        created_at: 'ASC',
      },
    });
  }

  async findOneByIdAndProduct(
    id: string,
    productId: string,
  ): Promise<ProductVariantEntity | null> {
    return this.findOne({
      where: {
        id,
        product_id: productId,
      },
    });
  }

  /* ================= BULK / HELPER ================= */

  async deactivateAllByProduct(productId: string): Promise<void> {
    await this.createQueryBuilder()
      .update(ProductVariantEntity)
      .set({ is_active: false })
      .where('product_id = :productId', { productId })
      .execute();
  }

  async deleteByProduct(productId: string): Promise<void> {
    await this.createQueryBuilder()
      .delete()
      .from(ProductVariantEntity)
      .where('product_id = :productId', { productId })
      .execute();
  }
}
