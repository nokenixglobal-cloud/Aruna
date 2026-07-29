//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\anggota.module.ts
//==========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Anggota } from "./entities/anggota.entity";
import { SimpananAnggota } from "../simpanan/entities/simpanan-anggota.entity";
import { Customer } from "../../sales/customers/entities/customer.entity"; 

import { AnggotaService } from "./anggota.service";
import { AnggotaImportService } from "./anggota-import.service";

import { AnggotaController } from "./anggota.controller";
import { AnggotaImportController } from "./anggota-import.controller";

import { WilayahModule } from "../../wilayah/wilayah.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Anggota,
      SimpananAnggota,
      Customer, // 🔥 TAMBAH DI SINI
    ]),
    WilayahModule,
  ],
  controllers: [
    AnggotaController,
    AnggotaImportController,
  ],
  providers: [
    AnggotaService,
    AnggotaImportService,
  ],
  exports: [
    AnggotaService,  
  ],
})
export class AnggotaModule {}