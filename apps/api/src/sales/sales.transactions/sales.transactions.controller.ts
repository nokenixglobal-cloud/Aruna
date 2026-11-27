// ====================================================================
// apps\api\src\sales\sales.transactions\sales.transactions.controller.ts
// ====================================================================

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { SalesTransactionsService } from './sales.transactions.service';
import { CreatePosCheckoutDto } from './dto/create-pos-checkout.dto';

@Controller('seller/:unitId')
export class SalesTransactionsController {
  constructor(
    private readonly service: SalesTransactionsService,
  ) {}

  // ==================================================
  // POS CHECKOUT
  // POST /seller/:unitId/pos/checkout
  // ==================================================

  @Post('pos/checkout')
  async checkout(
    @Param('unitId') unitId: string,
    @Body() dto: CreatePosCheckoutDto,
  ) {
    return this.service.checkout(
      unitId,
      dto,
    );
  }

  // ==================================================
  // ORDERS
  // ==================================================

  // GET /seller/:unitId/orders
  @Get('orders')
  async findAllOrders(
    @Param('unitId') unitId: string,
    @Query('status') status?: string,
    @Query('payment_status')
    paymentStatus?: string,
    @Query('tenant_id')
    tenantId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAllOrders(
      unitId,
      {
        status,
        payment_status:
          paymentStatus,
        tenant_id: tenantId,
        page: Number(
          page || 1,
        ),
        limit: Number(
          limit || 10,
        ),
      },
    );
  }

  // GET /seller/:unitId/orders/:orderId
  @Get('orders/:orderId')
  async findOneOrder(
    @Param('unitId') unitId: string,
    @Param('orderId') orderId: string,
    @Query('tenant_id')
    tenantId?: string,
  ) {
    return this.service.findOneOrder(
      unitId,
      orderId,
      tenantId,
    );
  }

  // PATCH /seller/:unitId/orders/:orderId/status
  @Patch('orders/:orderId/status')
  async updateOrderStatus(
    @Param('unitId') unitId: string,
    @Param('orderId') orderId: string,
    @Body()
    body: {
      status: string;
      payment_status?: string;
      fulfillment_status?: string;
      tenant_id?: string;
    },
  ) {
    return this.service.updateOrderStatus(
      unitId,
      orderId,
      body,
    );
  }

  // ==================================================
  // MANUAL ORDER
  // POST /seller/:unitId/orders
  // ==================================================

  @Post('orders')
  async createOrder(
    @Param('unitId') unitId: string,
    @Body() dto: CreatePosCheckoutDto,
  ) {
    return this.service.createOrderOnly(
      unitId,
      dto,
    );
  }

  // ==================================================
  // SALES LIST
  // GET /seller/:unitId/sales
  // ==================================================

  @Get('sales')
  async findAllSales(
    @Param('unitId') unitId: string,
    @Query('status')
    status?: string,
    @Query('tenant_id')
    tenantId?: string,
    @Query('page')
    page?: string,
    @Query('limit')
    limit?: string,
  ) {
    return this.service.findAllSales(
      unitId,
      {
        status,
        tenant_id: tenantId,
        page: Number(
          page || 1,
        ),
        limit: Number(
          limit || 10,
        ),
      },
    );
  }

  // ==================================================
  // SALES DETAIL
  // GET /seller/:unitId/sales/:trxId
  // ==================================================

  @Get('sales/:trxId')
  async findOneSale(
    @Param('unitId') unitId: string,
    @Param('trxId') trxId: string,
    @Query('tenant_id')
    tenantId?: string,
  ) {
    return this.service.findOneSale(
      unitId,
      trxId,
      tenantId,
    );
  }

  // ==================================================
  // REFUND
  // PATCH /seller/:unitId/sales/:trxId/refund
  // ==================================================

  @Patch('sales/:trxId/refund')
  async refundSale(
    @Param('unitId') unitId: string,
    @Param('trxId') trxId: string,
    @Body()
    body: {
      reason?: string;
      tenant_id?: string;
    },
  ) {
    return this.service.refundSale(
      unitId,
      trxId,
      body,
    );
  }
}

