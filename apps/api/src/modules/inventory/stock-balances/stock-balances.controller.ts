//==============================================================================
// apps\api\src\modules\inventory\stock-balances\stock-balances.controller.ts
//==============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { RequireTenantMenuRoute } from "../../../core/authz/tenant-menu.decorator";

import { StockBalancesService } from "./stock-balances.service";

import { CreateStockBalanceDto } from "./dto/create-stock-balance.dto";

import { UpdateStockBalanceDto } from "./dto/update-stock-balance.dto";

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller("stock-balances")
export class StockBalancesController {
  constructor(
    private readonly service: StockBalancesService,
  ) {}

  //==========================================================================
  // GET DASHBOARD
  //==========================================================================

  @Get()
  getDashboard(
    @Query("tenant_id")
    tenantId?: string,

    @Query("unit_uuid")
    unitUuid?: string,

    @Query("range")
    range?: string,

    @Query("warehouse_id")
    warehouseId?: string,
  ) {
    return this.service.getDashboard(
      tenantId,
      unitUuid,
      range ?? "30d",
      warehouseId,
    );
  }

  //==========================================================================
  // GET ONE STOCK
  //==========================================================================

  @Get(":id")
  getOne(
    @Param("id")
    id: string,
  ) {
    return this.service.findOne(id);
  }

  //==========================================================================
  // CREATE
  //==========================================================================

  @Post()
  create(
    @Body()
    dto: CreateStockBalanceDto,
  ) {
    return this.service.create(dto);
  }

  //==========================================================================
  // UPDATE
  //==========================================================================

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateStockBalanceDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  //==========================================================================
  // DELETE
  //==========================================================================

  @Delete(":id")
  remove(
    @Param("id")
    id: string,
  ) {
    return this.service.remove(id);
  }
}

