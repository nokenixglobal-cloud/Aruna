//==================================================================================
// D:\aruna\apps\api\src\company\accounting\liabilities\liabilities.controller.ts
//==================================================================================

import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../company.guard";

import { LiabilitiesService } from "./liabilities.service";
import { CreateLiabilityDto } from "./dto/create-liability.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/liabilities")
export class LiabilitiesController {
  constructor(private readonly service: LiabilitiesService) {}

  // ================= CREATE =================
  @Post()
  create(@Req() req: any, @Body() dto: CreateLiabilityDto) {
    const tenantId = req.user?.tenant_id;
    const companyId = req.companyId;

    if (!tenantId || !companyId) {
      throw new BadRequestException("Context tidak lengkap");
    }

    return this.service.create(dto, tenantId, companyId);
  }

  // ================= FIND ALL =================
  @Get()
  findAll(@Req() req: any) {
    const tenantId = req.user?.tenant_id;
    const companyId = req.companyId;

    if (!tenantId || !companyId) {
      throw new BadRequestException("Context tidak lengkap");
    }

    return this.service.findAll(companyId, tenantId);
  }
}
