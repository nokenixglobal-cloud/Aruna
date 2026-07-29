//=============================================================================================
// BrandConfigurationController (FINAL PERFECT - SINGLE SCOPE)
//=============================================================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { BrandConfigurationService } from "./brand-configuration.service";
import { UpdateBrandConfigurationDto } from "./dto/update-brand-configuration.dto";
import { UserGuard } from "../../system/users/user.guard";

@UseGuards(AuthGuard("jwt-user"), UserGuard)
@Controller("tenant")
export class BrandConfigurationController {
  constructor(private readonly service: BrandConfigurationService) {}

  // ================= TENANT =================
  @Get(":tenantId/brand-configuration")
  async getByTenant(
    @Param("tenantId", ParseUUIDPipe) tenantId: string
  ) {
    return {
      success: true,
      data: await this.service.getByTenant(tenantId),
    };
  }

  @Put(":tenantId/brand-configuration")
  async updateByTenant(
    @Param("tenantId", ParseUUIDPipe) tenantId: string,
    @Body() dto: UpdateBrandConfigurationDto
  ) {
    if (!dto?.brand_ids?.length) {
      throw new BadRequestException("brand_ids wajib diisi");
    }

    return {
      success: true,
      data: await this.service.updateByTenant(
        tenantId,
        dto.brand_ids
      ),
    };
  }

  // ================= UNIT =================
  @Get("unit/:unitId/brand-configuration")
  async getByUnit(
    @Param("unitId", ParseUUIDPipe) unitId: string
  ) {
    return {
      success: true,
      data: await this.service.getByUnit(unitId),
    };
  }

  @Put("unit/:unitId/brand-configuration")
  async updateByUnit(
    @Param("unitId", ParseUUIDPipe) unitId: string,
    @Body() dto: UpdateBrandConfigurationDto
  ) {
    if (!dto?.brand_ids?.length) {
      throw new BadRequestException("brand_ids wajib diisi");
    }

    return {
      success: true,
      data: await this.service.updateByUnit(
        unitId,
        dto.brand_ids
      ),
    };
  }
}