//===========================================================
// apps\api\src\system\billing\va\va.controller.ts
//===========================================================

import { Controller, Get, Post, Req, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UserGuard } from "../../../core/users/user.guard";
import { VAService } from "./va.service";

@Controller("system/billing/va")
export class VAController {
  constructor(private readonly service: VAService) {}

  // =================================================
  // GET / CREATE VA (PAYMENT INSTRUCTION)
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get()
  getVA(
    @Req() req: any,
    @Query("bank") bankCode?: string,
    @Query("accountId") bankAccountId?: string,
  ) {
    return this.service.getOrCreateVA(req.user.id, bankCode, bankAccountId);
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK / MANUAL CONFIRM)
  // =================================================
  @Post("callback")
  confirmVACallback(@Req() req: any) {
    return this.service.confirmPayment(
      req.body.user_id,
      req.body.bankCode ?? req.body.bank_code,
      req.body.accountId ?? req.body.account_id,
      req.body.invoiceId ?? req.body.invoice_id,
    );
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("confirm")
  confirmVA(@Req() req: any) {
    return this.service.confirmPayment(req.user.id, req.body?.bankCode, req.body?.accountId, req.body?.invoiceId);
  }

  // =================================================
  // GET PAYMENT STATUS
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("status")
  getStatus(@Req() req: any, @Query("invoiceId") invoiceId?: string) {
    return this.service.getStatus(req.user.id, invoiceId);
  }
}
