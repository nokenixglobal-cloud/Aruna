//==============================================================
// apps\api\src\koperasi\anggota-mutasi\anggota-mutasi.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AnggotaMutasiService } from "./anggota-mutasi.service";
import { AnggotaMutasiController } from "./anggota-mutasi.controller";

import { AnggotaMutasi } from "./entities/anggota-mutasi.entity";
import { Anggota } from "../anggota/entities/anggota.entity";
import { AnggotaModule } from "../anggota/anggota.module";
import { ApprovalEngineModule } from "../../core/approval-engine/approval-engine.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AnggotaMutasi,
      Anggota,
    ]),
    AnggotaModule, // ✅ PINDAH KE SINI
    ApprovalEngineModule,
  ],
  controllers: [AnggotaMutasiController],
  providers: [AnggotaMutasiService],
  exports: [AnggotaMutasiService],
})
export class AnggotaMutasiModule {}
