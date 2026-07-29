//=====================================================================================
// D:\aruna\apps\api\src\company\accounting\income-records\income-records.controller.ts
//=====================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../company.guard";
import { IncomeRecordsService } from "./income-records.service";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/income-records")
export class IncomeRecordsController {
  constructor(private readonly service: IncomeRecordsService) {}

  // ===== SUMMARY DASHBOARD =====
  @Get("summary")
  getSummary(@Req() req: any) {
    return this.service.getSummary(req.companyId);
  }

  @Get()
  findAll(@Req() req:any) {
    return this.service.findAll(req.companyId);
  }

  @Post()
  create(@Req() req:any, @Body() body:any) {
    return this.service.create(req.companyId, body);
  }
}