//==========================================================
// apps\api\src\company\approval-config\approval-config.controller.ts
//==========================================================

import {
  Controller,
  Get,
  Put,
  Param,
  Body,
} from "@nestjs/common";
import { ApprovalConfigService } from "./approval-config.service";
import { UpdateApprovalConfigDto } from "./dto/update-approval-config.dto";

@Controller("company/:companyId/approval-config")
export class ApprovalConfigController {

  constructor(
    private readonly service: ApprovalConfigService
  ) {}

  @Get()
  getByCompany(
    @Param("companyId") companyId: string,
  ) {
    return this.service.getByCompany(companyId);
  }

  @Put()
  update(
    @Param("companyId") companyId: string,
    @Body() dto: UpdateApprovalConfigDto,
  ) {
    return this.service.update(companyId, dto);
  }

}