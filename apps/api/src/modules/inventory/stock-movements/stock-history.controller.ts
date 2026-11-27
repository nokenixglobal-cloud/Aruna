//================================================================================
// apps/api/src/modules/inventory/stock-movements/stock-history.controller.ts
//================================================================================

import {
  Controller,
  Get,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { QueryStockHistoryDto } from '../stock-history/dto/query-stock-history.dto';
import { StockMovementsService } from './stock-movements.service';

@Controller('inventory/stock-history')
export class StockHistoryController {
  constructor(
    private readonly stockMovementsService: StockMovementsService,
  ) {}

  @Get()
  findAll(
    @Query() query: QueryStockHistoryDto,
    @Req() req: Request,
  ) {
    return this.stockMovementsService.findHistory(
      query,
      req.user,
    );
  }
}
