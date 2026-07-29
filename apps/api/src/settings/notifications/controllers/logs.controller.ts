//============================================================================
// D:\aruna\apps\api\src\settings\notifications\controllers\logs.controller.ts
//============================================================================

import { Controller, Get, Query } from '@nestjs/common';
import { NotificationLogsService } from '../services/logs.service';

@Controller('pengaturan/notifications/logs')
export class NotificationLogsController {
  constructor(private readonly service: NotificationLogsService) {}

  @Get()
  list(@Query('limit') limit?: number) {
    return this.service.list(limit ?? 100);
  }
}
