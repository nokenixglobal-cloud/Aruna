//==============================================
// apps/api/src/approvals/approval.controller.ts
//==============================================

import {
  Controller,
  Post,
  Body,
  Param,
  Req,
  Get,
  Query,
  UseGuards,
} from "@nestjs/common";

import { ApprovalService } from "./approval.service";
import { ApproveDto } from "./dto/approve.dto";

import { ApproverGuard } from "./guards/approver.guard";

import { AuthContextGuard } from "../system/guards/auth-context.guard";

/* =====================================================
   CONTROLLER

   AuthContextGuard:
   - autentikasi user/admin
   - menentukan authentication context
   - System → System Company aktif
   - Company → user.company_id

   ApproverGuard:
   - memastikan user boleh mengakses
     endpoint approval
===================================================== */

@UseGuards(
  AuthContextGuard,
)
@Controller(
  "approvals",
)
export class ApprovalController {

  constructor(
    private readonly service:
      ApprovalService,
  ) {}

  /* ===================================================
     REQUEST APPROVAL

     Semua request menggunakan company context
     yang sudah dibentuk oleh AuthContextGuard.
  =================================================== */

  @Post()
  request(
    @Req()
    req: any,

    @Body()
    dto: ApproveDto,
  ) {

    return this.service.request(
      req.companyId,
      req.user.id,
      dto,
    );

  }

  /* ===================================================
     APPROVE
  =================================================== */

  @UseGuards(
    ApproverGuard,
  )
  @Post(
    ":id/approve",
  )
  approve(

    @Param("id")
    id: string,

    @Req()
    req: any,

    @Body("note")
    note?: string,

  ) {

    return this.service.approve(
      id,
      req.user.id,
      req.companyId,
      note,
      req.user,
    );

  }

  // Super Admin review of Company onboarding documents is a system decision,
  // separate from a company's operational approval workflow.
  @Post("system/company-verification/:id/approve")
  approveCompanyVerification(@Param("id") id: string, @Req() req: any, @Body("note") note?: string) {
    return this.service.decideCompanyVerification(id, req.user, "approve", note);
  }

  @Post("system/company-verification/:id/reject")
  rejectCompanyVerification(@Param("id") id: string, @Req() req: any, @Body("note") note?: string) {
    return this.service.decideCompanyVerification(id, req.user, "reject", note);
  }

  /* ===================================================
     REJECT
  =================================================== */

  @UseGuards(
    ApproverGuard,
  )
  @Post(
    ":id/reject",
  )
  reject(

    @Param("id")
    id: string,

    @Req()
    req: any,

    @Body("note")
    note?: string,

  ) {

    return this.service.reject(
      id,
      req.user.id,
      req.companyId,
      note,
      req.user,
    );

  }

  /* ===================================================
     LIST PENDING
  =================================================== */

  @UseGuards(
    ApproverGuard,
  )
  @Get(
    "pending",
  )
  listPending(
    @Req()
    req: any,
  ) {

    return this.service.listPending(
      req.companyId,
      req.user,
    );

  }

  /* ===================================================
     LIST
  =================================================== */

  @UseGuards(
    ApproverGuard,
  )
  @Get()
  list(

    @Req()
    req: any,

    @Query("status")
    status?: string,

    @Query("entity_type")
    entityType?: string,

  ) {

    return this.service.list(
      req.companyId,
      status,
      entityType,
      req.user,
    );

  }

  /* ===================================================
     DETAIL
  =================================================== */

  @UseGuards(
    ApproverGuard,
  )
  @Get(
    ":id",
  )
  detail(

    @Param("id")
    id: string,

    @Req()
    req: any,

  ) {

    return this.service.detail(
      id,
      req.companyId,
      req.user,
    );

  }
}
