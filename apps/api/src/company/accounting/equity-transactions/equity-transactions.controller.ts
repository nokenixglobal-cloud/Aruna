//=================================================================================
// apps\api\src\company\accounting\equity-transactions\equity-transactions.controller.ts
//=================================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../system/guards/company.guard";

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

  @Patch(":id")
  correct(@Req() req: any, @Param("id") id: string, @Body() body: { party_id?: string | null; description?: string | null }) {
    return this.service.correct(req.companyId, req.user.id, id, body);
  }

  @Post(":id/cancel")
  cancel(@Req() req: any, @Param("id") id: string, @Body() body: { reason: string }) {
    return this.service.cancel(req.companyId, req.user.id, id, body.reason);
  }
}
