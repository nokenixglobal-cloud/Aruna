//=================================================================
// apps/api/src/modules/inventory/stock-out/stock-out.controller.ts
//=================================================================

import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { RequireTenantMenuRoute } from "../../../core/authz/tenant-menu.decorator";
import { Request } from "express";

import { CreateStockOutDto } from "./dto/create-stock-out.dto";
import { QueryStockOutDto } from "./dto/query-stock-out.dto";
import { StockOutService } from "./stock-out.service";

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller("inventory/stock-out")
export class StockOutController {
  constructor(
    private readonly stockOutService: StockOutService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateStockOutDto,
    @Req() req: Request,
  ) {
    return this.stockOutService.create(
      dto,
      req.user,
    );
  }

  @Get()
  findAll(
    @Query() query: QueryStockOutDto,
    @Req() req: Request,
  ) {
    return this.stockOutService.findAll(
      query,
      req.user,
    );
  }
}
