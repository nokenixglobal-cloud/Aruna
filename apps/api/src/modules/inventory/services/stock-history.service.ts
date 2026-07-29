//==========================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-history.service.ts
//==========================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockMovement } from '../entities/stock-movement.entity';

@Injectable()
export class StockHistoryService {
  constructor(
    @InjectRepository(StockMovement)
    private repo: Repository<StockMovement>,
  ) {}

  async findAll(query: any) {
    const qb = this.repo.createQueryBuilder('s')
      .orderBy('s.created_at', 'DESC');

    if (query.direction) {
      qb.andWhere('s.movement_direction = :d', { d: query.direction });
    }

    if (query.product_id) {
      qb.andWhere('s.product_id = :p', { p: query.product_id });
    }

    return qb.getMany();
  }
}
