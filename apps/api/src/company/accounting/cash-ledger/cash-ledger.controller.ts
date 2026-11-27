//======================================================================
// apps\api\src\company\accounting\cash-ledger\cash-ledger.controller.ts
//======================================================================

import {
  Controller,
  Get,
  Param,
  Req,
  UseGuards,
  Query,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../system/guards/company.guard";
import { CashLedgerService } from "./cash-ledger.service";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/cash-ledger")
export class CashLedgerController {
  constructor(private readonly service: CashLedgerService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.listAccountsWithBalance(req.companyId);
  }

  @Get(":id/balance")
  getBalance(@Param("id") id: string, @Req() req: any) {
    return this.service.getBalance(id, req.companyId);
  }

  // ✅ SATU-SATUNYA getLedger
  @Get(":id")
  getLedger(
    @Param("id") id: string,
    @Req() req: any,
    @Query("start_date") startDate?: string,
    @Query("end_date") endDate?: string,
  ) {
    return this.service.getLedger(
      id,
      req.companyId,
      startDate,
      endDate,
    );
  }
}
