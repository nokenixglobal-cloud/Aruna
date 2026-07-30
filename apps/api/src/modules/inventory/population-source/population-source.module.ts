//============================================================================
// apps\api\src\modules\inventory\population-source\population-source.module.ts
//============================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PopulationSource } from "./entities/population-source.entity";
import { PopulationSourceController } from "./population-source.controller";
import { PopulationSourceService } from "./population-source.service";

@Module({
  imports: [TypeOrmModule.forFeature([PopulationSource])],
  controllers: [PopulationSourceController],
  providers: [PopulationSourceService],
  exports: [PopulationSourceService],
})
export class PopulationSourceModule {}