//==================================================================
// D:\aruna\apps\api\src\system\bidang-usaha\bidang-usaha.module.ts
//==================================================================

import { Module } from "@nestjs/common";
import { BidangUsahaController } from "./bidang-usaha.controller";
import { BidangUsahaPublicController } from "./bidang-usaha.public.controller";
import { BidangUsahaService } from "./bidang-usaha.service";

@Module({
  controllers: [
    BidangUsahaController,
    BidangUsahaPublicController, // ⬅️ WAJIB
  ],
  providers: [BidangUsahaService],
  exports: [BidangUsahaService], // ⬅️ AMAN
})
export class BidangUsahaModule {}
