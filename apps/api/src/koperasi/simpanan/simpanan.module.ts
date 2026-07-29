//==========================================================
// D:\aruna\apps\api\src\koperasi\simpanan\simpanan.module.ts
//==========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SimpananAnggota } from "./entities/simpanan-anggota.entity";
import { SimpananService } from "./simpanan.service";
import { SimpananController } from "./simpanan.controller";
import { EquityTransactionsModule } from "../../company/accounting/equity-transactions/equity-transactions.module";

@Module({
  imports: [TypeOrmModule.forFeature([SimpananAnggota]),
    EquityTransactionsModule,
],
  controllers: [SimpananController],
  providers: [SimpananService],
  exports: [SimpananService],
})
export class SimpananModule {}
