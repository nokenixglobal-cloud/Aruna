import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { AdminNotificationsAdminService } from "./admin-notifications-admin.service";

@Controller("admin/notifications")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class AdminNotificationsAdminController {
  constructor(private readonly service: AdminNotificationsAdminService) {}

  @Get("read-state")
  async readState(@Req() req: { user?: Record<string, unknown> }) {
    return this.service.readState(req.user ?? {});
  }

  @Post("read")
  async markRead(
    @Req() req: { user?: Record<string, unknown> },
    @Body() body: { notification_id?: unknown; category?: unknown },
  ) {
    return this.service.markRead(req.user ?? {}, body ?? {});
  }

  @Get("sources")
  async notificationSources(@Req() req: { user?: Record<string, unknown> }) {
    return this.service.notificationSources(req.user ?? {});
  }

  @Post("sources/update")
  async updateNotificationSource(
    @Req() req: { user?: Record<string, unknown> },
    @Body() body: { source_key?: unknown; is_enabled?: unknown },
  ) {
    return this.service.updateNotificationSource(req.user ?? {}, body ?? {});
  }

  @Post("preferences/update")
  async updatePreferences(
    @Req() req: { user?: Record<string, unknown> },
    @Body() body: { sound_enabled?: unknown; sound_type?: unknown },
  ) {
    return this.service.updatePreferences(req.user ?? {}, body ?? {});
  }
}
