//============================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-out.controller.ts
//============================================================================

import { Controller, Post, Patch, Body, Param } from '@nestjs/common';

import { StockOutService } from '../services/stock-out.service';
import { StockOutDto } from '../dto/stock-out.dto';

@Controller('inventory/stock-out')
export class StockOutController {
  constructor(
    private readonly service: StockOutService,
  ) {}

  @Post()
  create(@Body() dto: StockOutDto) {
    return this.service.create(dto);
  }

  @Patch(':id/disable')
  disable(@Param('id') id: string) {
    return this.service.disable(id);
  }

  @Patch(':id/enable')
  enable(@Param('id') id: string) {
    return this.service.enable(id);
  }
}
