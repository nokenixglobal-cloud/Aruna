//===============================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-opname.controller.ts
//===============================================================================

import { Controller, Post, Body } from '@nestjs/common';

import { StockOpnameService } from '../services/stock-opname.service';
import { StockOpnameDto } from '../dto/stock-opname.dto';

@Controller('inventory/stock-opname')
export class StockOpnameController {
  constructor(
    private readonly service: StockOpnameService,
  ) {}

  @Post()
  opname(@Body() dto: StockOpnameDto) {
    return this.service.process(dto);
  }
}
