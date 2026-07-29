//================================================
// D:\aruna\apps\api\src\wilayah\wilayah.module.ts
//================================================


import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { WilayahController } from "./wilayah.controller";
import { WilayahService } from "./wilayah.service";

import { Provinsi } from "./entities/provinsi.entity";
import { Kabupaten } from "./entities/kabupaten.entity";
import { Kecamatan } from "./entities/kecamatan.entity";
import { Desa } from "./entities/desa.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Provinsi,
      Kabupaten,
      Kecamatan,
      Desa,
    ]),
  ],
  controllers: [WilayahController],
  providers: [WilayahService],
  exports: [WilayahService],
})
export class WilayahModule {}
