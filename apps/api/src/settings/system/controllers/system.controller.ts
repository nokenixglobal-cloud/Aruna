//=======================================================================
// D:\aruna\apps\api\src\settings\system\controllers\system.controller.ts
//=======================================================================

import { Controller, Get, Post, Body, Req } from '@nestjs/common';
import { SystemService } from '../services/system.service';
import { UpdateSystemSettingsDto } from '../dto/system-settings.dto';
import { UpdateFormatSettingsDto } from '../dto/format-settings.dto';

@Controller('pengaturan/system')
export class SystemController {
  constructor(private readonly service: SystemService) {}

  // ============================================================================
  // 1. GET SYSTEM SETTINGS
  // ============================================================================
  @Get()
  async getSettings() {
    return this.service.getSettings();
  }

  // ============================================================================
  // 2. UPDATE SYSTEM SETTINGS
  // ============================================================================
  @Post('update')
  async update(@Body() dto: UpdateSystemSettingsDto, @Req() req: any) {
    const userId = req.user?.id ?? null;
    return this.service.updateSettings(dto);
  }

  // ============================================================================
  // 3. GET FORMAT SETTINGS  (BARU)
  // ============================================================================
  @Get('format')
  async getFormatSettings() {
    return this.service.getFormatSettings();
  }

  // ============================================================================
  // 4. UPDATE FORMAT SETTINGS (BARU)
  // ============================================================================
  @Post('format/update')
  async updateFormatSettings(
    @Body() dto: UpdateFormatSettingsDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id ?? null;
    return this.service.updateFormatSettings(dto, userId);
  }
}
