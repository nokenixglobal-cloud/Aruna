//=============================================================
// D:\aruna\apps\api\src\koperasi\shu-rekap\shu-rekap.module.ts
//=============================================================

import { Module } from "@nestjs/common";
import { ShuRekapController } from "./shu-rekap.controller";
import { ShuRekapService } from "./shu-rekap.service";

@Module({
  controllers: [ShuRekapController],
  providers: [ShuRekapService],
  exports: [ShuRekapService],
})
export class ShuRekapModule {}
