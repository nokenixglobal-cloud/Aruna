//=============================================================================================
// apps/api/src/company/accounting/accounting-setting/controllers/payment-methods.public.controller.ts
//=============================================================================================

import {Controller, Get} from "@nestjs/common";
import {PaymentMethodsService} from "../services/payment-methods.service";

/* =====================================================
   PUBLIC CONTROLLER
===================================================== */

@Controller(
  "company/accounting/public/payment-methods",
)
export class PaymentMethodsPublicController {
  constructor(
    private readonly service:
      PaymentMethodsService,
  ) {}

  /* =====================================================
     LIST ACTIVE & PUBLIC PAYMENT METHODS
  ===================================================== */

  @Get()
  async findAll() {
    return this.service.findAllPublic();
  }
}