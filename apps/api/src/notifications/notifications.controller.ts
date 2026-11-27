//==============================================================
// apps\api\src\notifications\notifications.controller.ts
//==============================================================

import { Controller, Get, Post, Put, Body, Param, Req } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { CreateNotificationDto } from "./dto/create-notification.dto";
import { MarkReadDto } from "./dto/mark-read.dto";

@Controller("notifications")
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get()
  getMyNotifications(@Req() req) {
    return this.service.findByUser(req.user.id);
  }

  @Get("unread")
  async getUnread(@Req() req) {
    return { count: await this.service.unreadCount(req.user.id) };
  }

  @Get("recent")
  getRecentNotifications(@Req() req) {
    return this.service.recentForUser(req.user.id);
  }

  @Post()
  create(@Req() req, @Body() dto: CreateNotificationDto) {
    return this.service.create({ ...dto, user_id: req.user.id });
  }

  @Put("read/:id")
  markRead(@Req() req, @Param("id") id: string) {
    return this.service.markRead(id, req.user.id);
  }

  @Put("read-many")
  markMany(@Req() req, @Body() dto: MarkReadDto) {
    return this.service.markManyRead(dto.ids, req.user.id);
  }
}
