//===========================================================
// apps/api/src/system/billing/billing.module.ts
//===========================================================

import { Module } from "@nestjs/common";

// ===========================================================
// VA
// ===========================================================

import { VAController } from "./va/va.controller";
import { VAService } from "./va/va.service";

// ===========================================================
// QRIS
// ===========================================================

import { QRISController } from "./qris/qris.controller";
import { QRISService } from "./qris/qris.service";

// ===========================================================
// PAYMENT CONFIRMATION
// ===========================================================

import {
  PaymentConfirmationModule,
} from "./payment-confirmation/payment-confirmation.module";

// ===========================================================
// SETUP AWAL
// ===========================================================
//
// Dipakai oleh QRIS / billing untuk:
// - invoice
// - payment status
// - setup user
// ===========================================================

import { SetupAwalModule } from "../onboarding/setup-awal/setup.awal.module";


@Module({

  // =========================================================
  // IMPORTS
  // =========================================================

  imports: [

    SetupAwalModule,

    PaymentConfirmationModule,

  ],

  // =========================================================
  // CONTROLLERS
  // =========================================================

  controllers: [

    VAController,

    QRISController,

  ],

  // =========================================================
  // PROVIDERS
  // =========================================================

  providers: [

    VAService,

    QRISService,

  ],

  // =========================================================
  // EXPORTS
  // =========================================================

  exports: [

    VAService,

    QRISService,

    PaymentConfirmationModule,

  ],

})
export class BillingModule {}