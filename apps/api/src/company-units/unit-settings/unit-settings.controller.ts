//=====================================================================
// apps\api\src\company-units\unit-settings\unit-settings.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  BadRequestException,
  Query,
} from "@nestjs/common";

import {
  UnitSettingsService,
  SettingsMode,
} from "./unit-settings.service";

import { UpdateUnitSettingsDto } from "./dto/update-unit-settings.dto";
import { PosPricingSettingsEntity } from "./entities/pos-pricing-settings.entity";

@Controller("seller/:unitid/settings")
export class UnitSettingsController {
  constructor(
    private readonly service: UnitSettingsService,
  ) {}

  // =====================================================
  // VALIDATION
  // =====================================================

  private validateEntityId(entityId: string) {
    if (!entityId || entityId === "undefined") {
      throw new BadRequestException(
        "Invalid entityId",
      );
    }
  }

  private validateMode(
    mode?: string,
  ): SettingsMode {
    if (
      mode !== "TENANT" &&
      mode !== "UNIT"
    ) {
      throw new BadRequestException(
        "Invalid settings mode",
      );
    }

    return mode;
  }

  // =====================================================
  // UNIT SETTINGS
  // =====================================================

  @Get()
  getSettings(
    @Param("unitid") unitUuid: string,
  ) {
    this.validateEntityId(unitUuid);

    return this.service.get(unitUuid);
  }

  @Put()
  updateSettings(
    @Param("unitid") unitUuid: string,
    @Body() dto: UpdateUnitSettingsDto,
  ) {
    this.validateEntityId(unitUuid);

    return this.service.update(
      unitUuid,
      dto,
    );
  }

  // =====================================================
  // POS PRICING
  // =====================================================

  @Get("pos-pricing")
  getPosPricing(
    @Param("unitid") entityId: string,
    @Query("mode") mode?: string,
  ) {
    this.validateEntityId(entityId);

    const validMode =
      this.validateMode(mode);

    return this.service.getPosPricing(
      validMode,
      entityId,
    );
  }

  @Put("pos-pricing")
  updatePosPricing(
    @Param("unitid") entityId: string,
    @Query("mode") mode: string,
    @Body()
    dto: Partial<PosPricingSettingsEntity>,
  ) {
    this.validateEntityId(entityId);

    const validMode =
      this.validateMode(mode);

    return this.service.updatePosPricing(
      validMode,
      entityId,
      dto,
    );
  }
}