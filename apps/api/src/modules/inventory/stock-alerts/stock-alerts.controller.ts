//==========================================================================
// apps\api\src\modules\inventory\stock-alerts\stock-alerts.controller.ts
//==========================================================================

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

import { StockAlertsService } from "./stock-alerts.service";

import { CreateStockAlertDto } from "./dto/create-stock-alert.dto";
import { UpdateStockAlertDto } from "./dto/update-stock-alert.dto";

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller("stock-alerts")
export class StockAlertsController {
  constructor(
    private readonly service: StockAlertsService,
  ) {}

  @Get()
  findAll(
    @Query("tenant_id")
    tenantId?: string,

    @Query("unit_uuid")
    unitUuid?: string,

    @Query("product_id")
    productId?: string,

    @Query("variant_id")
    variantId?: string,

    @Query("warehouse_id")
    warehouseId?: string,
  ) {
    return this.service.findAll(
      tenantId,
      unitUuid,
      productId,
      variantId,
      warehouseId,
    );
  }

  @Get(":id")
  findOne(
    @Param("id")
    id: string,
  ) {
    return this.service.findOne(id);
  }

  @Post()
  create(
    @Body()
    dto: CreateStockAlertDto,
  ) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateStockAlertDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  @Delete(":id")
  remove(
    @Param("id")
    id: string,
  ) {
    return this.service.remove(id);
  }
}

