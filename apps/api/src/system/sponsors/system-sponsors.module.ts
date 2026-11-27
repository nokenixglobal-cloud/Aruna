//=====================================================================
// apps/api/src/system/sponsors/system-sponsors.module.ts
//=====================================================================



import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { SystemSponsorsController } from "./system-sponsors.controller";
import { PublicSponsorsController } from "./public-sponsors.controller";
import { SystemSponsorsService } from "./system-sponsors.service";
import { SystemSponsorEntity } from "./entities/system-sponsor.entity";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemSponsorEntity,
      Provinsi,
    ]),
  ],

  controllers: [
    SystemSponsorsController,
    PublicSponsorsController,
  ],

  providers: [
    SystemSponsorsService,
  ],

  exports: [
    SystemSponsorsService,
  ],
})
export class SystemSponsorsModule {}
