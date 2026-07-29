//======================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\controllers\opening-balance.controller.ts
//======================================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../company.guard";
import { OpeningBalanceService } from "../services/opening-balance.service";
import { CreateOpeningBalanceDto } from "../dto/create-opening-balance.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/opening-balance")
export class OpeningBalanceController {
  constructor(private readonly service: OpeningBalanceService) {}

  // ================= GET ALL =================
  @Get()
  findAll(@Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findAll(companyId);
  }

  // ================= CREATE =================
  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateOpeningBalanceDto,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.create(
      companyId,
      req.user.id,
      {
        cash_account_id: dto.cash_account_id,
        amount: dto.amount,
        description: dto.description,
      },
    );
  }
}