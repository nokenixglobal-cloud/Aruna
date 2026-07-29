//=====================================================================================
// D:\aruna\apps\api\src\settings\notifications\controllers\notifications.controller.ts
//=====================================================================================

import { Controller, Get, Post, Body } from '@nestjs/common';
import { NotificationsService } from '../services/notifications.service';
import { UpdateNotificationSettingsDto } from '../dto/notifications.dto';

@Controller('pengaturan/notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get('settings')
  async getSettings() {
    return this.service.getSettings();
  }

  @Post('settings/update')
  async updateSettings(@Body() dto: UpdateNotificationSettingsDto) {
    return this.service.updateSettings(dto);
  }
}
