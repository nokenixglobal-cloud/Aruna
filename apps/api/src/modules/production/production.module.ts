//==============================================================
// D:\aruna\apps\api\src\modules\production\production.module.ts
//==============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductionController } from './manufacturing/production.controller';
import { ProductionService } from './manufacturing/production.service';

import { PopulationModule } from './population/population.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([]),

    // sub modules
    PopulationModule,
  ],

  controllers: [
    ProductionController,
  ],

  providers: [
    ProductionService,
  ],

  exports: [
    ProductionService,
    PopulationModule,
  ],
})
export class ProductionModule {}