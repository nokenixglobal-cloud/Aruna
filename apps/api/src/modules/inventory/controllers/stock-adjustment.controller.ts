//===================================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-adjustment.controller.ts
//===================================================================================

import { Controller, Post, Body } from '@nestjs/common';

import { StockAdjustmentService } from '../services/stock-adjustment.service';
import { StockAdjustmentDto } from '../dto/stock-adjustment.dto';

@Controller('inventory/stock-adjustment')
export class StockAdjustmentController {
  constructor(
    private readonly service: StockAdjustmentService,
  ) {}

  @Post()
  adjust(@Body() dto: StockAdjustmentDto) {
    return this.service.adjust(dto);
  }
}
