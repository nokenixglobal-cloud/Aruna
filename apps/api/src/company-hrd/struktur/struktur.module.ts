//=====================================================
// apps\api\src\company-hrd\struktur\struktur.module.ts
//=====================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CompanyStruktur } from "./entities/struktur.entity";
import { StrukturService } from "./struktur.service";
import { StrukturController } from "./struktur.controller";
import { ApprovalEngineModule } from "../../core/approval-engine/approval-engine.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyStruktur]),
    ApprovalEngineModule,
  ],
  providers: [StrukturService],
  controllers: [StrukturController],
  exports: [StrukturService], // ✅ optional tapi bagus untuk future use
})
export class StrukturModule {}
