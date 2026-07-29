//======================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-base.service.ts
//======================================================================

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StockMovement } from '../entities/stock-movement.entity';

export abstract class StockBaseService {
  constructor(
    @InjectRepository(StockMovement)
    protected readonly repo: Repository<StockMovement>,
  ) {}

  protected async createMovement(data: {
    warehouse_id: string;
    product_id: string;
    variant_id?: string;
    quantity: number;
    movement_direction: 'IN' | 'OUT';
    movement_reason: string;
    cost_per_unit?: number;
    total_cost?: number;
  }) {
    // ⬇️ KUNCI TIPE DI SINI
    const movement: StockMovement = this.repo.create({
      warehouse_id: data.warehouse_id,
      product_id: data.product_id,
      variant_id: data.variant_id,
      quantity: data.quantity,
      movement_direction: data.movement_direction,
      movement_reason: data.movement_reason,
      cost_per_unit: data.cost_per_unit,
      total_cost: data.total_cost,
    });

    return this.repo.save(movement);
  }
}
