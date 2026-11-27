import { Body, Controller, Get, Patch, Put, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { AdminAuditLogService } from "./services/admin-audit-log.service";
import { AdminSecurityService } from "./services/admin-security.service";
import { AdminDataRetentionService } from "./services/admin-data-retention.service";
import { AdminAccessRulesService } from "./services/admin-access-rules.service";

@Controller("admin/settings")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class AdminSettingsController {
  constructor(
    private readonly auditLogs: AdminAuditLogService,
    private readonly security: AdminSecurityService,
    private readonly retention: AdminDataRetentionService,
    private readonly accessRules: AdminAccessRulesService,
  ) {}

  @Get("audit-logs")
  listAuditLogs(@Req() req: any, @Query() query: Record<string, unknown>) {
    return this.auditLogs.list(req.user ?? {}, query ?? {});
  }

  @Get("security/overview")
  securityOverview(@Req() req: any, @Query() query: Record<string, unknown>) {
    return this.security.overview(
      req.user ?? {},
      String(req.user?.sid ?? "") || undefined,
      query ?? {},
    );
  }

  @Patch("security/sessions/revoke")
  revokeSession(@Req() req: any, @Body() body: { session_id?: string }) {
    return this.security.revoke(req.user ?? {}, String(body?.session_id ?? ""));
  }

  @Get("data-retention")
  listDataRetention(@Req() req: any) {
    return this.retention.list(req.user ?? {});
  }

  @Patch("data-retention")
  updateDataRetention(@Req() req: any, @Body() body: { setting_key?: unknown; retention_days?: unknown }) {
    return this.retention.update(req.user ?? {}, body ?? {});
  }

  @Get("access-rules")
  getAccessRules(@Req() req: any) {
    return this.accessRules.get(req.user ?? {});
  }

  @Put("access-rules")
  saveAccessRules(@Req() req: any, @Body() body: Record<string, unknown>) {
    return this.accessRules.save(req.user ?? {}, body?.rules);
  }
}
