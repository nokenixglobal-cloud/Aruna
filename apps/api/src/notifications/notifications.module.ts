//==============================================================
// apps\api\src\notifications\notifications.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Notification } from "./entities/notification.entity";
import { NotificationsService } from "./notifications.service";
import { NotificationsController } from "./notifications.controller";
import { BusinessNotificationSettingsController } from "./business-notification-settings.controller";
import { BusinessNotificationSettingsService } from "./business-notification-settings.service";

@Module({
  imports: [TypeOrmModule.forFeature([Notification])],
  providers: [NotificationsService, BusinessNotificationSettingsService],
  controllers: [NotificationsController, BusinessNotificationSettingsController],
  exports: [NotificationsService],
})
export class NotificationsModule {}
