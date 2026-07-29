//==============================================================
// D:\aruna\apps\api\src\notifications\notifications.controller.ts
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
  getUnread(@Req() req) {
    return { count: this.service.unreadCount(req.user.id) };
  }

  @Post()
  create(@Body() dto: CreateNotificationDto) {
    return this.service.create(dto);
  }

  @Put("read/:id")
  markRead(@Param("id") id: string) {
    return this.service.markRead(id);
  }

  @Put("read-many")
  markMany(@Body() dto: MarkReadDto) {
    return this.service.markManyRead(dto.ids);
  }
}
