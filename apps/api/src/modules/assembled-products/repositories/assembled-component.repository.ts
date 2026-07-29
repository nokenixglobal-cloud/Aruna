//================================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\repositories\assembled-component.repository.ts
//================================================================================================

import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssembledComponentEntity } from '../entities/assembled-component.entity';

@Injectable()
export class AssembledComponentRepository extends Repository<AssembledComponentEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(
      AssembledComponentEntity,
      dataSource.createEntityManager(),
    );
  }

  /* ================= FIND ALL ================= */
  async findAllByAssembledProduct(
    assembledProductId: string,
  ): Promise<AssembledComponentEntity[]> {
    return this.createQueryBuilder('c')
      .where('c.assembled_product_id = :id', {
        id: assembledProductId,
      })
      .orderBy('c.created_at', 'ASC')
      .getMany();
  }

  /* ================= DELETE ================= */
  async deleteByAssembledProduct(
    assembledProductId: string,
  ): Promise<void> {
    await this.createQueryBuilder()
      .delete()
      .from(AssembledComponentEntity)
      .where('assembled_product_id = :id', {
        id: assembledProductId,
      })
      .execute();
  }
}