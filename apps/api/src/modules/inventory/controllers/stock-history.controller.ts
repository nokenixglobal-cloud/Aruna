//================================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\stock-history.controller.ts
//================================================================================

import { Controller, Get, Query } from '@nestjs/common';
import { StockHistoryService } from '../services/stock-history.service';

@Controller('inventory/stock-movements')
export class StockHistoryController {
  constructor(private readonly service: StockHistoryService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }
}
