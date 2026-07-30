//===================================================================================
// apps\api\src\marketplace\product-configuration\product-configuration.controller.ts
//===================================================================================

import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ProductConfigurationService } from "./product-configuration.service";
import { SaveProductConfigurationDto } from "./dto/save-product-configuration.dto";
import { UserGuard } from "../../system/users/user.guard";

@UseGuards(AuthGuard("jwt-user"), UserGuard)
@Controller("tenant")
export class ProductConfigurationController {
  constructor(
    private readonly service: ProductConfigurationService
  ) {}

  // ==================================================
  // SAVE PRODUCT CONFIG (TENANT)
  // ==================================================
  @Put(":tenantId/product-configuration")
  async save(
    @Param("tenantId") tenantId: string,
    @Body() dto: SaveProductConfigurationDto
  ) {
    if (!tenantId) {
      throw new BadRequestException("Tenant ID tidak valid");
    }

    dto.tenant_id = tenantId;
    delete dto.unit_uuid;

    const result = await this.service.saveConfiguration(dto, tenantId);

    return {
      success: true,
      message: "Product configuration saved (tenant)",
      total: result.length,
    };
  }

  // ==================================================
  // SAVE BY UNIT (PRIMARY FLOW)
  // ==================================================
  @Put("unit/:unit_uuid/product-configuration")
  async saveByUnit(
    @Param("unit_uuid") unit_uuid: string,
    @Body() dto: SaveProductConfigurationDto
  ) {
    if (!unit_uuid) {
      throw new BadRequestException("Unit UUID tidak valid");
    }

    dto.unit_uuid = unit_uuid;
    delete dto.tenant_id;

    const result = await this.service.saveConfiguration(dto);

    return {
      success: true,
      message: "Product configuration saved (unit)",
      total: result.length,
    };
  }

  // ==================================================
  // GET CONFIG BY TENANT
  // ==================================================
  @Get(":tenantId/product-configuration")
  async getByTenant(
    @Param("tenantId") tenantId: string
  ) {
    if (!tenantId) {
      throw new BadRequestException("Tenant ID tidak valid");
    }

    return {
      success: true,
      data: await this.service.getConfigurationByTenant(tenantId),
    };
  }

  // ==================================================
  // GET CONFIG BY UNIT (PRIMARY)
  // ==================================================
  @Get("unit/:unit_uuid/product-configuration")
  async getByUnit(
    @Param("unit_uuid") unit_uuid: string
  ) {
    if (!unit_uuid) {
      throw new BadRequestException("Unit UUID tidak valid");
    }

    return {
      success: true,
      data: await this.service.getConfigurationByUnit(unit_uuid),
    };
  }
}