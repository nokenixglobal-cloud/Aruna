//=============================================================================
// apps\api\src\modules\inventory\stock-movements\stock-movements.controller.ts 
//=============================================================================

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

import { StockMovementsService } from "./stock-movements.service";

import { CreateStockMovementDto } from "./dto/create-stock-movement.dto";

import { UpdateStockMovementDto } from "./dto/update-stock-movement.dto";

@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/inventory')
@Controller("stock-movements")
export class StockMovementsController {
  constructor(
    private readonly service: StockMovementsService,
  ) {}

  @Get()
  findAll(
    @Query("tenant_id")
    tenantId?: string,

    @Query("unit_uuid")
    unitUuid?: string,

    @Query("warehouse_id")
    warehouseId?: string,
  ) {
    return this.service.findAll(
      tenantId,
      unitUuid,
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
    dto: CreateStockMovementDto,
  ) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Body()
    dto: UpdateStockMovementDto,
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

