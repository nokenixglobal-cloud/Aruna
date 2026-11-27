//========================================================================

// apps\api\src\modules\inventory\warehouses\warehouses.controller.ts

//========================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
} from "@nestjs/common";

import { WarehousesService } from "./warehouses.service";

import { CreateWarehouseDto } from "./dto/create-warehouse.dto";

import { UpdateWarehouseDto } from "./dto/update-warehouse.dto";
import { RequireTenantMenuRoute } from "../../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute([
  '/dashboard/:contextUuid/unit-konfigurasi/warehouse',
  '/dashboard/:contextUuid/persediaan/products',
  '/dashboard/:contextUuid/persediaan/inventory',
])
@Controller("warehouses")
export class WarehousesController {
  constructor(
    private service: WarehousesService,
  ) {}

  //========================================================================
  // GET ALL
  //========================================================================

  @Get()
  getAll(
    @Query("tenantId") tenantId?: string,
    @Query("unitUuid") unitUuid?: string,
  ) {
    return this.service.findAll(
      tenantId,
      unitUuid,
    );
  }

  //========================================================================
  // POPULATION DETAIL
  //========================================================================

  @Get(":id/population-detail")
  getPopulationDetail(
    @Param("id") id: string,
  ) {
    return this.service.getPopulationDetail(
      id,
    );
  }

  //========================================================================
  // CREATE
  //========================================================================

  @Post()
  create(
    @Body() dto: CreateWarehouseDto,
  ) {
    return this.service.create(dto);
  }

  //========================================================================
  // UPDATE
  //========================================================================

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateWarehouseDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  //========================================================================
  // DELETE
  //========================================================================

  @Delete(":id")
  remove(
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }
}
