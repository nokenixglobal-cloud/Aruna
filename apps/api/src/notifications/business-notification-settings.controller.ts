import { Body, Controller, Get, Put, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { BusinessNotificationSettingsService } from "./business-notification-settings.service";

@Controller("notifications/business-settings")
@UseGuards(AuthGuard("jwt-user"))
export class BusinessNotificationSettingsController {
  constructor(private readonly service: BusinessNotificationSettingsService) {}

  @Get()
  getSettings(
    @Req() req: { user?: Record<string, any> },
    @Query("scope") scope: string,
    @Query("context_id") contextId?: string,
  ) {
    return this.service.getSettings(req.user ?? {}, scope, contextId);
  }

  @Put()
  updateSetting(
    @Req() req: { user?: Record<string, any> },
    @Body() body: { scope?: unknown; context_id?: unknown; source_key?: unknown; is_enabled?: unknown },
  ) {
    return this.service.updateSetting(req.user ?? {}, body ?? {});
  }
}
