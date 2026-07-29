//=========================================================================
// D:\aruna\apps\api\src\modules\inventory\controllers\orders.controller.ts
//=========================================================================

import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Patch,
  Delete,
} from "@nestjs/common";

import { OrdersService } from "../services/orders.service";
import { CreateOrderDto } from "../dto/create-order.dto";

@Controller("inventory/orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // ============================================================
  // CREATE ORDER
  // ============================================================
  @Post()
  async create(@Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(dto);
  }

  // ============================================================
  // GET ALL ORDERS
  // ============================================================
  @Get()
  async findAll() {
    return this.ordersService.findAll();
  }

  // ============================================================
  // GET ORDER BY ID
  // ============================================================
  @Get(":id")
  async findOne(@Param("id") id: string) {
    return this.ordersService.findOne(id);
  }

  // ============================================================
  // SEND TO KASIR
  // ============================================================
  @Patch(":id/send-to-kasir")
  async sendToKasir(@Param("id") id: string) {
    return this.ordersService.sendToKasir(id);
  }

  // ============================================================
  // WAITING PAYMENT (POS)
  // ============================================================
  @Get("waiting/kasir")
  async waitingKasir() {
    return this.ordersService.findWaitingKasir();
  }

  // ============================================================
  // DELETE ORDER
  // ============================================================
  @Delete(":id")
  async remove(@Param("id") id: string) {
    return this.ordersService.remove(id);
  }
}