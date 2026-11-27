//======================================================
// apps/api/src/dashboard/dashboard.controller.ts
//======================================================

import {
  Controller,
  Get,
  Param,
  Req,
  SetMetadata,
  UseGuards,
} from "@nestjs/common";

import { AuthContextGuard } from "../system/guards/auth-context.guard";
import { CompanyGuard } from "../system/guards/company.guard";

import {
  DashboardService,
} from "./dashboard.service";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller("dashboard")
@SetMetadata("prefer-user-auth", true)
@UseGuards(
  AuthContextGuard,
  CompanyGuard,
)
export class DashboardController {

  constructor(
    private readonly dashboardService:
      DashboardService,
  ) {}

  /* ===================================================
     SUMMARY

     GET /dashboard/:contextUuid/summary

     Context:
       TENANT  → tenant_id
       COMPANY → company_id
       UNIT    → unit_uuid
  =================================================== */

  @Get(":contextUuid/summary")
  async getSummary(
    @Param("contextUuid")
    contextUuid: string,

    @Req()
    req: any,
  ) {

    return this.dashboardService.getSummary(
      contextUuid,
      req.user,
    );
  }
}
