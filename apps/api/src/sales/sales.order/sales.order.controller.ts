//==================================================================
// apps\api\src\sales\sales.order\sales.order.controller.ts
//==================================================================
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { SalesOrderService } from './sales.order.service';
import { CreateSalesOrderDto } from './dto/create-sales-order.dto';
import { RequireTenantMenuRoute } from '../../core/authz/tenant-menu.decorator';

@RequireTenantMenuRoute('/dashboard/:contextUuid/sales/order')
@Controller('sales/orders')
export class SalesOrderController {
  constructor(
    private readonly service: SalesOrderService,
  ) {}

  // ==================================================
  // CREATE ORDER
  // ==================================================
  @Post()
  create(@Body() dto: CreateSalesOrderDto) {
    return this.service.create(dto);
  }

  // ==================================================
  // GET ALL ORDERS
  // ==================================================
  @Get()
  findAll(
    @Query('unit_id') unitId?: string,
    @Query('status') status?: string,
  ) {
    return this.service.findAll(unitId, status);
  }

  // ==================================================
  // GET DETAIL ORDER
  // ==================================================
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // ==================================================
  // UPDATE SALES STATUS (ORDER LEVEL)
  // ==================================================
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.service.updateStatus(id, body.status);
  }
}
