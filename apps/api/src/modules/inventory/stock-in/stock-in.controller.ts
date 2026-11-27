//=================================================================
// apps/api/src/modules/inventory/stock-in/stock-in.controller.ts
//=================================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';
import { Request } from 'express';

import { CreateStockInDto } from './dto/create-stock-in.dto';
import { QueryStockInDto } from './dto/query-stock-in.dto';
import { StockInService } from './stock-in.service';

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller('inventory/stock-in')
export class StockInController {
  constructor(private readonly stockInService: StockInService) {}

  @Post()
  create(
    @Body() dto: CreateStockInDto,
    @Req() req: Request,
  ) {
    return this.stockInService.create(dto, req.user);
  }

  @Get()
  findAll(
    @Query() query: QueryStockInDto,
    @Req() req: Request,
  ) {
    return this.stockInService.findAll(query, req.user);
  }
}

