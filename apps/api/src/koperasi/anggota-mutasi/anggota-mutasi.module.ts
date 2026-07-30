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

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AnggotaMutasi,
      Anggota,
    ]),
    AnggotaModule, // ✅ PINDAH KE SINI
  ],
  controllers: [AnggotaMutasiController],
  providers: [AnggotaMutasiService],
  exports: [AnggotaMutasiService],
})
export class AnggotaMutasiModule {}
