//=======================================================================
// apps/api/src/modules/inventory/stock-opname/stock-opname.controller.ts
//=======================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';
import { Request } from 'express';

import { CreateStockOpnameDto } from './dto/create-stock-opname.dto';
import { UpdateStockOpnameDto } from './dto/update-stock-opname.dto';
import { StockOpnameService } from './stock-opname.service';

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller('inventory/stock-opname')
export class StockOpnameController {
  constructor(
    private readonly stockOpnameService: StockOpnameService,
  ) {}

  @Get()
  findAll(
    @Query('tenant_id') tenantId?: string,
    @Query('unit_uuid') unitUuid?: string,
    @Query('warehouse_id') warehouseId?: string,
    @Query('status') status?: string,
  ) {
    return this.stockOpnameService.findAll(
      tenantId,
      unitUuid,
      warehouseId,
      status,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stockOpnameService.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateStockOpnameDto,
    @Req() req: Request,
  ) {
    return this.stockOpnameService.create(dto, req.user);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStockOpnameDto,
  ) {
    return this.stockOpnameService.update(id, dto);
  }

  @Post(':id/finalize')
  finalize(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.stockOpnameService.finalize(id, req.user);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.stockOpnameService.remove(id);
  }
}
