//==============================================================
// apps\api\src\upload\population\population-upload.module.ts
//==============================================================

import { Module } from '@nestjs/common';
import { PopulationUploadController } from './population-upload.controller';
import { PopulationUploadService } from './population-upload.service';

@Module({
  controllers: [PopulationUploadController],
  providers: [PopulationUploadService],
  exports: [PopulationUploadService],
})
export class PopulationUploadModule {}