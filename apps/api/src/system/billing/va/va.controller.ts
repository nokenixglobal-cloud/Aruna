//===========================================================
// apps\api\src\system\billing\va\va.controller.ts
//===========================================================

import { Controller, Get, Post, Req, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UserGuard } from "../../users/user.guard";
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
    @Query("bank") bankCode?: string
  ) {
    return this.service.getOrCreateVA(req.user.id, bankCode);
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK / MANUAL CONFIRM)
  // =================================================
  @Post("callback")
  confirmVACallback(@Req() req: any) {
    return this.service.confirmPayment(req.body.user_id);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("confirm")
  confirmVA(@Req() req: any) {
    return this.service.confirmPayment(req.user.id);
  }

  // =================================================
  // GET PAYMENT STATUS
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("status")
  getStatus(@Req() req: any) {
    return this.service.getStatus(req.user.id);
  }
}
