//======================================================================
// D:\aruna\apps\api\src\company\accounting\cash-accounts\cash-accounts.controller.ts
//======================================================================

import {
  Controller,
  Get,
  Req,
  UseGuards,
  Param,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../company.guard";
import { CashAccountsService } from "./cash-accounts.service";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/cash-accounts")
export class CashAccountsController {
  constructor(private readonly service: CashAccountsService) {}

  // ================= LIST AKUN KAS =================
  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.companyId);
  }

  // ================= SALDO TERAKHIR AKUN =================
  @Get(":id/balance")
  getBalance(@Param("id") id: string, @Req() req: any) {
    return this.service.getBalance(id, req.companyId);
  }
}
