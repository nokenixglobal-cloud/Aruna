//===========================================================
// apps\api\src\system\billing\qris\qris.controller.ts
//===========================================================

import { Controller, Post, Get, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UserGuard } from "../../users/user.guard";
import { QRISService } from "./qris.service";

@Controller("system/billing/qris")
export class QRISController {
  constructor(private readonly service: QRISService) {}

  // =================================================
  // CREATE QRIS (PAYMENT INSTRUCTION)
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("create")
  createQRIS(@Req() req: any) {
    return this.service.createQRIS(req.user.id);
  }

  // =================================================
  // GET PAYMENT STATUS (POLLING UI)
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("status")
  getStatus(@Req() req: any) {
    return this.service.getStatus(req.user.id);
  }

  // =================================================
  // CONFIRM PAYMENT
  // (CALLBACK GATEWAY / MANUAL CONFIRM)
  // =================================================
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("confirm")
  confirmQRIS(@Req() req: any) {
    return this.service.confirmPayment(req.user.id);
  }
}
