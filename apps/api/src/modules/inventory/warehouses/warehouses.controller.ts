//========================================================================
// D:\aruna\apps\api\src\modules\inventory\warehouses\warehouses.controller.ts
//========================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from "@nestjs/common";
import { WarehousesService } from "./warehouses.service";
import { CreateWarehouseDto } from "./dto/create-warehouse.dto";
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto";

@Controller("units/:unitUuid/warehouses")
export class WarehousesController {
  constructor(private service: WarehousesService) {}

  @Get()
  getAll(@Param("unitUuid") unitUuid: string) {
    return this.service.findAll(unitUuid);
  }

  @Get(":id/population-detail")
  getPopulationDetail(
    @Param("id") id: string
  ) {
    return this.service.getPopulationDetail(id);
  }

  @Post()
  create(@Param("unitUuid") unitUuid: string, @Body() dto: CreateWarehouseDto) {
    return this.service.create(unitUuid, dto);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateWarehouseDto
  ) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
