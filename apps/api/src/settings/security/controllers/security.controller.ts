//===========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\security.controller.ts
//===========================================================================

import { Controller, Get, Post, Body } from '@nestjs/common';
import { SecurityService } from '../services/security.service';
import { UpdateSecuritySettingsDto } from '../dto/security-settings.dto';

@Controller('pengaturan/security')
export class SecurityController {
  constructor(private readonly service: SecurityService) {}

  @Get()
  async getSettings() {
    return this.service.getSettings();
  }

  @Post()
  async update(@Body() dto: UpdateSecuritySettingsDto) {
    return this.service.updateSettings(dto);
  }
}
