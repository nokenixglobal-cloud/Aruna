//===============================================================
//apps\api\src\core\approval-engine\approval-engine.controller.ts
//===============================================================
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";

import { ApprovalEngineService } from "./approval-engine.service";
import {
  ApprovalRequestContext,
  ProcessApprovalInput,
} from "./approval-engine.types";
import { AuthContextGuard } from "../../system/guards/auth-context.guard";

@Controller("approval-engine")
@UseGuards(AuthContextGuard)
export class ApprovalEngineController {
  constructor(
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  private isSystemSuperAdmin(req: any): boolean {
    const roles = Array.isArray(req.user?.roles)
      ? req.user.roles.map((role: any) =>
          String(typeof role === "string" ? role : role?.name ?? "")
            .trim()
            .toLowerCase(),
        )
      : [];

    return req.user?.scope === "system" && roles.includes("super_admin");
  }

  @Get("context")
  getContext(@Req() req: any) {
    return {
      company_id: req.companyId,
      scope: req.user.scope ?? "company",
    };
  }

  @Get("configuration")
  getConfiguration(
    @Req() req: any,
    @Query("menu_id") menuId: string,
  ) {
    return this.approvalEngine.getConfiguration(
      req.companyId,
      menuId,
    );
  }

  @Get("requests")
  getApprovalRequests(
    @Req() req: any,
    @Query("status") status?: string,
  ) {
    return this.approvalEngine.getApprovalRequests(
      req.companyId,
      status,
      String(req.user.id),
      this.isSystemSuperAdmin(req),
    );
  }

  @Get("request/:requestId")
  getRequest(
    @Req() req: any,
    @Param("requestId") requestId: string,
  ) {
    return this.approvalEngine.getApprovalRequestDetail(
      requestId,
      req.companyId,
      String(req.user.id),
      this.isSystemSuperAdmin(req),
    );
  }

  @Post("check")
  async checkApproval(
    @Req() req: any,
    @Body() context: ApprovalRequestContext,
  ) {
    const required = await this.approvalEngine.requiresApproval({
      ...context,
      company_id: req.companyId,
      requester_id: String(req.user.id),
    });

    return { required };
  }

  @Post("start")
  startApproval(
    @Req() req: any,
    @Body() context: ApprovalRequestContext,
  ) {
    return this.approvalEngine.startApproval({
      ...context,
      company_id: req.companyId,
      requester_id: String(req.user.id),
    });
  }

  @Post("process")
  processApproval(
    @Req() req: any,
    @Body() input: ProcessApprovalInput,
  ) {
    return this.approvalEngine.processApproval({
      ...input,
      company_id: req.companyId,
      actor_user_id: String(req.user.id),
      is_system_super_admin: this.isSystemSuperAdmin(req),
    });
  }
}
