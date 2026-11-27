//===============================================================================
// apps\api\src\company-hrd\jabatan-tanggungjawab\jabatan-tanggungjawab.module.ts
//===============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { JabatanTanggungjawabController } from "./jabatan-tanggungjawab.controller";
import { JabatanTanggungjawabService } from "./jabatan-tanggungjawab.service";
import { JabatanTanggungjawabRepository } from "./repositories/jabatan-tanggungjawab.repository";
import { JabatanTanggungjawab } from "./entities/jabatan-tanggungjawab.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      JabatanTanggungjawab,
    ]),
  ],
  controllers: [
    JabatanTanggungjawabController,
  ],
  providers: [
    JabatanTanggungjawabService,
    JabatanTanggungjawabRepository,
  ],
  exports: [
    JabatanTanggungjawabService,
  ],
})
export class JabatanTanggungjawabModule {}