//======================================================
// apps/api/src/master/constants/constants.controller.ts
//======================================================

import {
  Controller,
  Get,
} from "@nestjs/common";

import {
  ACCOUNT_TYPES,
  PAYMENT_METHOD_TYPES,
} from "./payment-method-types";

/* =====================================================
   CONTROLLER
===================================================== */

@Controller(
  "master/constants",
)

export class ConstantsController {

  /* =====================================================
     ACCOUNT TYPES
  ===================================================== */

  @Get(
    "account-types",
  )
  getAccountTypes() {
    return ACCOUNT_TYPES;
  }

  /* =====================================================
     PAYMENT METHOD TYPES
  ===================================================== */

  @Get(
    "payment-method-types",
  )
  getPaymentMethodTypes() {
    return PAYMENT_METHOD_TYPES;
  }
}