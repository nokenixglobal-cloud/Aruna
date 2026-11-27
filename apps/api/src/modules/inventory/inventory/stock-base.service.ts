//======================================================================
// apps/api/src/modules/inventory/inventory/stock-base.service.ts
//======================================================================

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StockMovement } from '../stock-movements/entities/stock-movement.entity';
import { MovementDirection } from '../inventory/enums/movement-direction.enum';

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
    movement_direction: MovementDirection;
    movement_reason: string;
    cost_per_unit?: number;
    total_cost?: number;
  }) {
    const movement = this.repo.create({
      warehouse_id: data.warehouse_id,
      product_id: data.product_id,
      variant_id: data.variant_id ?? null,
      quantity: data.quantity,
      movement_direction: data.movement_direction,
      movement_reason: data.movement_reason,
      cost_per_unit: data.cost_per_unit ?? null,
      total_cost: data.total_cost ?? null,
    });

    return this.repo.save(movement);
  }
}