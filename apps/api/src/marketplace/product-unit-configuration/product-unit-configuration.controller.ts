//=====================================================================================================
//D:\aruna\apps\api\src\marketplace\product-unit-configuration\product-unit-configuration.controller.ts
//=====================================================================================================

import {
  Body,
  Controller,
  Get,
  Put,
  Param,
  UseGuards,
  ParseUUIDPipe,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { ProductUnitConfigurationService } from "./product-unit-configuration.service";
import { SaveProductUnitConfigurationDto } from "./dto/save-configuration.dto";
import { UserGuard } from "../../system/users/user.guard";

@UseGuards(AuthGuard("jwt-user"), UserGuard)
@Controller("tenant")
export class ProductUnitConfigurationController {
  constructor(
    private readonly service: ProductUnitConfigurationService
  ) {}

  // ================= UNIT =================
  @Get("unit/:unitId/product-units/configuration")
  async get(
    @Param("unitId", ParseUUIDPipe) unitId: string
  ) {
    return {
      success: true,
      data: await this.service.findByUnit("", unitId),
    };
  }

  @Put("unit/:unitId/product-units/configuration")
  async save(
    @Param("unitId", ParseUUIDPipe) unitId: string,
    @Body() dto: SaveProductUnitConfigurationDto
  ) {
    if (!dto?.unit_ids?.length) {
      throw new BadRequestException("unit_ids wajib diisi");
    }

    return {
      success: true,
      data: await this.service.saveForUnit(
        "", // tenantId tidak dipakai (ikuti service existing)
        unitId,
        dto.unit_ids
      ),
    };
  }
}