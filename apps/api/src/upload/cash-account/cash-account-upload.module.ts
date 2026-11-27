//======================================================
// apps/api/src/upload/cash-account/cash-account-upload.module.ts
//======================================================

import {
  Module,
} from "@nestjs/common";

import {
  CashAccountUploadController,
} from "./cash-account-upload.controller";

import {
  CashAccountUploadService,
} from "./cash-account-upload.service";

@Module({
  controllers: [
    CashAccountUploadController,
  ],

  providers: [
    CashAccountUploadService,
  ],

  exports: [
    CashAccountUploadService,
  ],
})
export class CashAccountUploadModule {}