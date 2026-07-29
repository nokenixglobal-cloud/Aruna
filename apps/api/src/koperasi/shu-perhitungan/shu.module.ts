//===================================================
// D:\aruna\apps\api\src\koperasi\shu\entities\shu-perhitungan.entity.ts
//===================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ShuService } from "./shu.service";
import { ShuController } from "./shu.controller";
import { ShuPerhitungan } from "./entities/shu-perhitungan.entity";
import { ShuAnggota } from "./entities/shu-anggota.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([ShuPerhitungan, ShuAnggota]),
  ],
  controllers: [ShuController],
  providers: [ShuService],
})
export class ShuModule {}
