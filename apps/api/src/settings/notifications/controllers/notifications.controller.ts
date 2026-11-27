import { Body, Controller, ForbiddenException, Get, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UpdateNotificationSettingsDto } from "../dto/notifications.dto";
import { NotificationsService } from "../services/notifications.service";

type AdminRequest = { user: { id: string; isSuperAdmin: boolean } };

@UseGuards(AuthGuard("jwt-admin"))
@Controller("pengaturan/notifications")
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get("settings")
  getSettings(@Req() request: AdminRequest) {
    if (!request.user.isSuperAdmin) throw new ForbiddenException();
    return this.service.getSettings();
  }

  @Post("settings/update")
  updateSettings(@Req() request: AdminRequest, @Body() dto: UpdateNotificationSettingsDto) {
    if (!request.user.isSuperAdmin) throw new ForbiddenException();
    return this.service.updateSettings(dto, request.user.id);
  }
}
