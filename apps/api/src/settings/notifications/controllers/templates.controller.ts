//=================================================================================
// D:\aruna\apps\api\src\settings\notifications\controllers\templates.controller.ts
//=================================================================================

import { Controller, Post, Body, Get } from '@nestjs/common';
import {
  CreateNotificationTemplateDto,
  UpdateNotificationTemplateDto,
  DeleteNotificationTemplateDto,
} from '../dto/notifications.dto';
import { NotificationTemplatesService } from '../services/templates.service';

@Controller('pengaturan/notifications/templates')
export class NotificationTemplatesController {
  constructor(private readonly service: NotificationTemplatesService) {}

  @Post('create')
  create(@Body() dto: CreateNotificationTemplateDto) {
    return this.service.create(dto);
  }

  @Get()
  list() {
    return this.service.list();
  }

  @Post('update')
  update(@Body() dto: UpdateNotificationTemplateDto) {
    return this.service.update(dto);
  }

  @Post('delete')
  delete(@Body() dto: DeleteNotificationTemplateDto) {
    return this.service.delete(dto);
  }
}
