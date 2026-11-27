//======================================================================
// apps/api/src/modules/inventory/order/orders.controller.ts
//======================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { OrdersService } from './orders.service';

import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@RequireTenantMenuRoute('/dashboard/:contextUuid/bisnis-aktivitas/pesanan')
@Controller('inventory/orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  //====================================================================
  // CREATE ORDER
  //====================================================================

  @Post()
  async create(
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.createOrder(dto);
  }

  //====================================================================
  // GET ALL ORDERS
  //====================================================================

  @Get()
  // POS also reads tenant orders to manage pending-payment sales.
  @RequireTenantMenuRoute([
    '/dashboard/:contextUuid/bisnis-aktivitas/pesanan',
    '/dashboard/:contextUuid/penjualan',
  ])
  async findAll(
    @Query('tenant_id')
    tenantId?: string,

    @Query('unit_uuid')
    unitUuid?: string,

    @Query('source')
    source?: string,
  ) {
    return this.ordersService.findAll(
      tenantId,
      unitUuid,
      source === 'marketplace' || source === 'dashboard' || source === 'production'
        ? source
        : undefined,
    );
  }

  @Get('production')
  @RequireTenantMenuRoute([
    '/dashboard/:contextUuid/operasional/proses-produksi',
    '/dashboard/:contextUuid/operasional/timeline',
  ])
  async findProductionOrders(
    @Query('tenant_id') tenantId?: string,
    @Query('unit_uuid') unitUuid?: string,
  ) {
    return this.ordersService.findAll(tenantId, unitUuid, 'production');
  }

  //====================================================================
  // WAITING PAYMENT / KASIR
  //====================================================================

  @Get('waiting/kasir')
  async waitingKasir(
    @Query('tenant_id')
    tenantId?: string,

    @Query('unit_uuid')
    unitUuid?: string,
  ) {
    return this.ordersService.findWaitingKasir(
      tenantId,
      unitUuid,
    );
  }


  //====================================================================
  // UPDATE PRODUCTION STATUS ON ORDER ITEM
  //====================================================================

  @Patch('items/:itemId/production-status')
  @RequireTenantMenuRoute([
    '/dashboard/:contextUuid/operasional/proses-produksi',
    '/dashboard/:contextUuid/operasional/timeline',
  ])
  async updateProductionItemStatus(
    @Param('itemId') itemId: string,
    @Body('status') status: string,
    @Query('tenant_id') tenantId?: string,
    @Query('unit_uuid') unitUuid?: string,
  ) {
    return this.ordersService.updateProductionItemStatus(
      itemId,
      status,
      tenantId,
      unitUuid,
    );
  }  
  //====================================================================
  // GET ORDER BY ID
  //====================================================================

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ) {
    return this.ordersService.findOne(id);
  }

  //====================================================================
  // SEND TO KASIR
  //====================================================================

  @Patch(':id/send-to-kasir')
  async sendToKasir(
    @Param('id') id: string,
  ) {
    return this.ordersService.sendToKasir(id);
  }

  //====================================================================
  // UPDATE ORDER
  //====================================================================

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateOrderDto,
  ) {
    return this.ordersService.updateOrder(
      id,
      dto,
    );
  }

  @Patch(':id/marketplace-shipping')
  @RequireTenantMenuRoute('/dashboard/:contextUuid/bisnis-aktivitas/pesanan-marketplace')
  async updateMarketplaceShipping(
    @Param('id') id: string,
    @Body() body: { mode?: string; entity_id?: string; tenant_id?: string; unit_uuid?: string; courier?: string; service?: string; tracking_number?: string; status?: string },
    @Req() req: any,
  ) {
    return this.ordersService.updateMarketplaceShipping(id, req.user, {
      ...body,
      entity_id: body.entity_id ?? body.tenant_id ?? body.unit_uuid,
    });
  }

  @Get('marketplace/shipping-action-count')
  @RequireTenantMenuRoute('/dashboard/:contextUuid/bisnis-aktivitas/pesanan-marketplace')
  async getMarketplaceShippingActionCount(
    @Query('tenant_id') tenantId: string | undefined,
    @Query('unit_uuid') unitUuid: string | undefined,
    @Req() req: any,
  ) {
    return this.ordersService.getMarketplaceShippingActionCount(req.user, tenantId, unitUuid);
  }

  @Post(':id/marketplace-shipping-quote')
  @RequireTenantMenuRoute('/dashboard/:contextUuid/bisnis-aktivitas/pesanan-marketplace')
  async createMarketplaceShippingQuote(
    @Param('id') id: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    return this.ordersService.createMarketplaceShippingQuote(id, req.user, {
      ...body,
      entity_id: body.entity_id ?? body.tenant_id ?? body.unit_uuid,
    });
  }

  //====================================================================
  // DELETE ORDER
  //====================================================================

  @Delete(':id')
  async remove(
    @Param('id') id: string,
  ) {
    return this.ordersService.remove(id);
  }
}

