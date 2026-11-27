//=====================================================================
// apps/api/src/system/supporters/system-supporters.module.ts
//=====================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SystemSupporterEntity } from "./entities/system-supporters.entity";
import { SystemSupportersController } from "./system-supporters.controller";
import { SystemSupportersService } from "./system-supporters.service";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";
import { PublicSupportersController } from "./public-supporters.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemSupporterEntity,
      Provinsi,
    ]),
  ],

  controllers: [
    SystemSupportersController,
    PublicSupportersController,
  ],

  providers: [
    SystemSupportersService,
  ],

  exports: [
    SystemSupportersService,
  ],
})
export class SystemSupportersModule {}
