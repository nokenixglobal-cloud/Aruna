import { Body, Controller, Get, Patch, Put, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { BusinessSecurityService } from "./business-security.service";

@Controller("auth/user/business-security")
@UseGuards(AuthGuard("jwt-user"))
export class BusinessSecurityController {
  constructor(private readonly security: BusinessSecurityService) {}

  @Get("overview")
  overview(@Req() req: any, @Query() query: Record<string, unknown>) {
    return this.security.overview(req.user ?? {}, query?.scope, query?.context_id, req.user?.sid, query ?? {});
  }

  @Get("audit-logs")
  auditLogs(@Req() req: any, @Query() query: Record<string, unknown>) {
    return this.security.auditLogs(req.user ?? {}, query?.scope, query?.context_id, query ?? {});
  }

  @Get("access-rules")
  getAccessRules(@Req() req: any, @Query() query: Record<string, unknown>) {
    return this.security.getAccessRules(req.user ?? {}, query?.scope, query?.context_id);
  }

  @Put("access-rules")
  saveAccessRules(@Req() req: any, @Query() query: Record<string, unknown>, @Body() body: Record<string, unknown>) {
    return this.security.saveAccessRules(req.user ?? {}, query?.scope, query?.context_id, body?.rules);
  }

  @Patch("sessions/revoke")
  revoke(@Req() req: any, @Body() body: Record<string, unknown>) {
    return this.security.revoke(req.user ?? {}, body?.scope, body?.context_id, body?.session_id);
  }
}
