//===============================================================
// D:\aruna\apps\api\src\modules\production\population\population.module.ts
//===============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PopulationController } from './population.controller';
import { PopulationService } from './population.service';
import { PopulationRepository } from './repositories/population.repository';

import { PopulationBatch } from './entities/population-batch.entity';
import { PopulationMovement } from './entities/population-movement.entity';
import { PopulationDailyLog } from './entities/population-daily-log.entity';
import { PopulationCost } from './entities/population-cost.entity';
import { PopulationHarvest } from './entities/population-harvest.entity';

import { PopulationUploadModule } from '../../../upload/population/population-upload.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PopulationBatch,
      PopulationMovement,
      PopulationDailyLog,
      PopulationCost,
      PopulationHarvest,
    ]),

    // upload media batch
    PopulationUploadModule,
  ],

  controllers: [
    PopulationController,
  ],

  providers: [
    PopulationService,
    PopulationRepository,
  ],

  exports: [
    PopulationService,
    PopulationRepository,
    TypeOrmModule,
  ],
})
export class PopulationModule {}