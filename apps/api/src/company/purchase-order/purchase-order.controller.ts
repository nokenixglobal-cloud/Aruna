//=================================================================
// apps\api\src\company\purchase-order\purchase-order.controller.ts
//=================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
} from "@nestjs/common";

import { PurchaseOrderService } from "./purchase-order.service";
import { CreatePurchaseOrderDto } from "./dto/create-purchase-order.dto";
import { UpdatePurchaseOrderDto } from "./dto/update-purchase-order.dto";

@Controller("companies/purchase-orders")
export class PurchaseOrderController {
  constructor(
    private readonly service: PurchaseOrderService,
  ) {}

  @Get()
  async findAll(@Req() req: any) {
    return this.service.findAll(
      req.user.company_id,
    );
  }

  @Get(":id")
  async findOne(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.findOne(
      req.user.company_id,
      id,
    );
  }

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreatePurchaseOrderDto,
  ) {
    return this.service.create(
      req.user.company_id,
      dto,
    );
  }

  @Put()
  async update(
    @Req() req: any,
    @Body() dto: UpdatePurchaseOrderDto,
  ) {
    return this.service.update(
      req.user.company_id,
      dto,
    );
  }

  @Delete(":id")
  async remove(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.remove(
      req.user.company_id,
      id,
    );
  }
}