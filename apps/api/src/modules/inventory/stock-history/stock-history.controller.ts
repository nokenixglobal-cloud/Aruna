//==========================================================================
// apps/api/src/modules/inventory/stock-history/stock-history.controller.ts
//==========================================================================

import {
  Controller,
  Get,
  Query,
  Req,
} from '@nestjs/common';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';
import { Request } from 'express';

import { QueryStockHistoryDto } from './dto/query-stock-history.dto';
import { StockHistoryService } from './stock-history.service';

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller('inventory/stock-history')
export class StockHistoryController {
  constructor(
    private readonly stockHistoryService: StockHistoryService,
  ) {}

  @Get()
  findAll(
    @Query() query: QueryStockHistoryDto,
    @Req() req: Request,
  ) {
    return this.stockHistoryService.findAll(
      query,
      req.user,
    );
  }
}
