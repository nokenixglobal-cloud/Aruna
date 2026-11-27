//=============================================================================
//apps\api\src\system\onboarding\create-tenants\tenant-onboarding.controller.ts
//=============================================================================

import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantOnboardingService } from "./tenant-onboarding.service";
import { ApprovalService } from "../../../approvals/approval.service";
import { RegionalAdminGuard } from "../../guards/regional-admin.guard";

@Controller("tenant/onboarding")
@UseGuards(AuthGuard("jwt-user"))
export class TenantOnboardingController {
  constructor(private readonly service: TenantOnboardingService) {}

  @Get("mine")
  mine(@Req() req: any) {
    return this.service.mine(req.user.id);
  }

  @Post("prepare-payment")
  preparePayment(@Req() req: any, @Body() dto: any) {
    return this.service.preparePayment(req.user.id, dto);
  }

  @Post("submit")
  submit(@Req() req: any, @Body() dto: any) {
    return this.service.submitForVerification(req.user.id, dto);
  }
}

@Controller("admin/tenant-onboarding")
@UseGuards(AuthGuard("jwt-admin"), RegionalAdminGuard)
export class AdminTenantOnboardingController {
  constructor(
    private readonly service: TenantOnboardingService,
    private readonly approvals: ApprovalService,
  ) {}

  @Get()
  list(@Req() req: any, @Query("status") status?: string) {
    return this.service.list(status, req.user);
  }

  @Get(":id")
  getOne(@Req() req: any, @Param("id") id: string) {
    return this.service.getOne(id, req.user);
  }

  @Post(":id/approve")
  approve(@Req() req: any, @Param("id") id: string) {
    return this.approvals.approveTenantApplication(id, req.user);
  }

  @Post(":id/reject")
  reject(@Req() req: any, @Param("id") id: string, @Body("reason") reason: string) {
    return this.approvals.rejectTenantApplication(id, req.user, reason);
  }
}
