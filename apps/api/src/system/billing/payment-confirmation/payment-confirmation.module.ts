//======================================================================
// apps/api/src/system/billing/payment-confirmation/payment-confirmation.module.ts
//======================================================================

import {
  Module,
} from "@nestjs/common";

import {
  PaymentConfirmationService,
} from "./payment-confirmation.service";

@Module({

  providers: [
    PaymentConfirmationService,
  ],

  exports: [
    PaymentConfirmationService,
  ],

})
export class PaymentConfirmationModule {}