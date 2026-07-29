//=====================================================================
// D:\aruna\apps\api\src\settings\notifications\notifications.module.ts
//=====================================================================

import { Module } from '@nestjs/common';
import { NotificationsController } from './controllers/notifications.controller';
import { NotificationsService } from './services/notifications.service';
import { NotificationTemplatesController } from './controllers/templates.controller';
import { NotificationTemplatesService } from './services/templates.service';

@Module({
  controllers: [
    NotificationsController,
    NotificationTemplatesController,
  ],
  providers: [
    NotificationsService,
    NotificationTemplatesService,
  ],
})
export class NotificationsModule {}
