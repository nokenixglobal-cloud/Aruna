//=====================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-in.service.ts
//=====================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StockMovement } from '../entities/stock-movement.entity';
import { StockInDto } from '../dto/stock-in.dto';
import { MovementDirection } from '../enums/movement-direction.enum';
import { StockBaseService } from './stock-base.service';

@Injectable()
export class StockInService extends StockBaseService {
  constructor(
    @InjectRepository(StockMovement)
    protected readonly repo: Repository<StockMovement>,
  ) {
    super(repo);
  }

  async create(dto: StockInDto) {
    const movements = dto.items.map(item =>
      this.createMovement({
        warehouse_id: dto.warehouse_id,
        product_id: item.product_id,
        variant_id: item.variant_id ?? undefined, // ⬅️ JANGAN null
        quantity: item.qty,
        movement_direction: MovementDirection.IN,
        movement_reason: dto.movement_reason,
        cost_per_unit: item.cost_per_unit ?? undefined,
        total_cost: item.qty * (item.cost_per_unit || 0),
      }),
    );

    return Promise.all(movements);
  }

  // =============================
  // DIPANGGIL OLEH CONTROLLER
  // =============================
  async disable(id: string) {
    return this.repo.update(id, { is_active: false });
  }

  async enable(id: string) {
    return this.repo.update(id, { is_active: true });
  }
}
