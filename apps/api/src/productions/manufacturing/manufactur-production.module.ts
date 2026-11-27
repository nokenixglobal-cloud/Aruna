//===============================================================
// apps\api\src\productions\manufacturing\manufactur-production.module.ts
//===============================================================

import { Module } from '@nestjs/common';

import { ProductionController } from './manufactur-production.controller';
import { ProductionService } from './manufactur-production.service';

@Module({
  controllers: [
    ProductionController,
  ],

  providers: [
    ProductionService,
  ],

  exports: [
    ProductionService,
  ],
})
export class ManufacturProductionModule {}