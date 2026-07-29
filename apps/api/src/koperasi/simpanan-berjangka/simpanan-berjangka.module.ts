//===============================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\simpanan-berjangka.module.ts
//===============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SimpananBerjangka } from "./entities/simpanan-berjangka.entity";
import { Anggota } from "../anggota/entities/anggota.entity"; // ⬅️ WAJIB

import { SimpananBerjangkaService } from "./simpanan-berjangka.service";
import { SimpananBerjangkaController } from "./simpanan-berjangka.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SimpananBerjangka,
      Anggota, // ⬅️ sekarang valid
    ]),
  ],
  controllers: [SimpananBerjangkaController],
  providers: [SimpananBerjangkaService],
})
export class SimpananBerjangkaModule {}
