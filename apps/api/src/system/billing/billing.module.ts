//===========================================================
// apps\api\src\system\billing\billing.module.ts
//===========================================================

import { Module } from "@nestjs/common";

import { VAController } from "./va/va.controller";
import { VAService } from "./va/va.service";

import { QRISController } from "./qris/qris.controller";
import { QRISService } from "./qris/qris.service";

// 🔑 Setup Awal dipakai untuk update status user & subscription
import { SetupAwalModule } from "../setup-awal/setup.awal.module";

@Module({
  imports: [
    SetupAwalModule,
  ],

  controllers: [
    VAController,
    QRISController,
  ],

  providers: [
    VAService,
    QRISService,
  ],

  exports: [
    // diexport kalau nanti dipakai module lain (admin, cron, webhook)
    VAService,
    QRISService,
  ],
})
export class BillingModule {}
