//=================================================================================
// D:\aruna\apps\api\src\company\accounting\equity-transaction\equity-transactions.controller.ts
//=================================================================================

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

import { EquityTransactionsService } from "./equity-transactions.service";
import { CreateEquityTransactionDto } from "./dto/create-equity-transaction.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/equity-transactions")
export class EquityTransactionsController {
  constructor(private readonly service: EquityTransactionsService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.companyId);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateEquityTransactionDto) {
    return this.service.create(
      req.companyId,
      req.user.tenant_id,
      req.user.id,
      dto,
    );
  }
}
