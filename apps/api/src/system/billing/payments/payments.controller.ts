//=====================================================================
// D:\aruna\apps\api\src\system\billing\payments\payments.controller.ts
//=====================================================================

import { Controller, Post, Body, Req } from "@nestjs/common";
import { PaymentsService } from "./payments.service";

@Controller("system/billing/payments")
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post("create")
  create(@Req() req: any, @Body() body: any) {
    return this.service.createPayment(req.user.id, body);
  }

  @Post("confirm")
  confirm(@Req() req: any, @Body("paymentId") paymentId: string) {
    return this.service.confirmPayment(req.user.id, paymentId);
  }
}
