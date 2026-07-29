//======================================================================
// D:\aruna\apps\api\src\modules\inventory\services\stock-out.service.ts
//======================================================================

import { Injectable } from '@nestjs/common';

import { StockBaseService } from './stock-base.service';
import { StockOutDto } from '../dto/stock-out.dto';

@Injectable()
export class StockOutService extends StockBaseService {
  async create(dto: StockOutDto) {
    const movements = dto.items.map(item =>
      this.createMovement({
        warehouse_id: dto.warehouse_id,
        product_id: item.product_id,
        variant_id: item.variant_id ?? undefined, // ⬅️ PENTING
        quantity: item.qty,
        movement_direction: 'OUT',
        movement_reason: dto.movement_reason,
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
