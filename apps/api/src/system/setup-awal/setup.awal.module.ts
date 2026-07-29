//==============================================================
// D:\aruna\apps\api\src\system\setup-awal\setup-awal.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { SetupAwalController } from "./setup.awal.controller";
import { SetupAwalService } from "./setup.awal.service";

// UploadModule sudah benar
import { UploadModule } from "../../upload/upload.module";

@Module({
  imports: [
    UploadModule, // wajib
  ],
  controllers: [
    SetupAwalController,
  ],
  providers: [
    SetupAwalService,
  ],
  exports: [
    SetupAwalService, // 🔑 INI KUNCI UTAMANYA
  ],
})
export class SetupAwalModule {}
