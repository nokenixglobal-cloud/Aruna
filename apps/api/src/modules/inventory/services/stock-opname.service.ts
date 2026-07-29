//=========================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-opname.service.ts
//=========================================================================

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StockMovement } from '../entities/stock-movement.entity';
import { StockOpnameDto } from '../dto/stock-opname.dto';

@Injectable()
export class StockOpnameService {
  constructor(
    @InjectRepository(StockMovement)
    private readonly repo: Repository<StockMovement>,
  ) {}

  async process(dto: StockOpnameDto) {
    // draft mode (belum final)
    if (!dto.finalize) {
      return { status: 'draft' };
    }

		const movements = dto.items
			.map(item => {
				const diff = item.physical_qty - item.system_qty;
				if (diff === 0) return undefined;

				return this.repo.create({
					warehouse_id: dto.warehouse_id,
					product_id: item.product_id,
					variant_id: item.variant_id ?? undefined,
					quantity: Math.abs(diff),
					movement_direction: diff > 0 ? 'IN' : 'OUT',
					movement_reason: 'opname',
				});
			})
			.filter((v): v is StockMovement => Boolean(v));

		return this.repo.save(movements);
  }
}
