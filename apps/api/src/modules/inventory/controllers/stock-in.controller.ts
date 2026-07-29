//===========================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-in.controller.ts
//===========================================================================

import { Controller, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { StockInService } from '../services/stock-in.service';
import { StockInDto } from '../dto/stock-in.dto';

@Controller('inventory/stock-in')
export class StockInController {
  constructor(private service: StockInService) {}

  @Post()
  create(@Body() dto: StockInDto) {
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
