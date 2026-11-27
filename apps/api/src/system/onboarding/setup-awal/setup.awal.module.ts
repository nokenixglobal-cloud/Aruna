//==============================================================
// apps\api\src\system\setup-awal\setup.awal.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { SetupAwalController } from "./setup.awal.controller";
import { SetupAwalService } from "./setup.awal.service";

// ============================================================
// UPLOAD
// ============================================================
import { UploadModule } from "../../../upload/upload.module";

// ============================================================
// PAYMENT CONFIRMATION
// ============================================================
import { PaymentConfirmationModule } from "../../billing/payment-confirmation/payment-confirmation.module";
import { AdminGuard } from "../../guards/admin.guard";

@Module({
  imports: [
    // UploadService
    UploadModule,
    // PaymentConfirmationService
    PaymentConfirmationModule,
  ],
  controllers: [
    SetupAwalController,
  ],
  providers: [
    SetupAwalService,
    AdminGuard,
  ],
  exports: [
    SetupAwalService,
  ],
})
export class SetupAwalModule {}
