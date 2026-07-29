//==============================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\unit-settings.controller.ts
//==============================================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { UnitSettingsService } from './unit-settings.service';
import { UpdateUnitSettingsDto } from './dto/update-unit-settings.dto';

// ✅ OPTIONAL (kalau mau strict DTO nanti)
import { PosPricingSettingsEntity } from './entities/pos-pricing-settings.entity';

@Controller('seller/:unitid/settings')
export class UnitSettingsController {
  constructor(
    private readonly service: UnitSettingsService,
  ) {}

  // =========================
  // VALIDATION HELPER
  // =========================
  private validate(unitUuid: string) {
    if (!unitUuid || unitUuid === 'undefined') {
      throw new BadRequestException('Invalid unitUuid');
    }
  }

  // =========================
  // UNIT SETTINGS
  // =========================
  @Get()
  getSettings(@Param('unitid') unitUuid: string) {
    this.validate(unitUuid);
    return this.service.get(unitUuid);
  }

  @Put()
  updateSettings(
    @Param('unitid') unitUuid: string,
    @Body() dto: UpdateUnitSettingsDto,
  ) {
    this.validate(unitUuid);
    return this.service.update(unitUuid, dto);
  }

  // =====================================================
  // 🔥 POS PRICING ENDPOINT
  // =====================================================

  // GET POS PRICING
  @Get('pos-pricing')
  getPosPricing(@Param('unitid') unitUuid: string) {
    this.validate(unitUuid);
    return this.service.getPosPricing(unitUuid);
  }

  // UPDATE POS PRICING
  @Put('pos-pricing')
  updatePosPricing(
    @Param('unitid') unitUuid: string,
    @Body() dto: Partial<PosPricingSettingsEntity>,
  ) {
    this.validate(unitUuid);
    return this.service.updatePosPricing(unitUuid, dto);
  }
}