//=============================================================
// apps\api\src\modules\inventory\showcases\showcases.module.ts
//=============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShowcaseEntity } from "./entities/showcase.entity";
import { ShowcasesController } from './showcases.controller';
import { ShowcasesService } from './showcases.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ShowcaseEntity,
    ]),
  ],
  controllers: [
    ShowcasesController,
  ],
  providers: [
    ShowcasesService,
  ],
  exports: [
    ShowcasesService,
  ],
})
export class ShowcasesModule {}