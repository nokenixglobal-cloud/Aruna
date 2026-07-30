//==============================================================================
// apps\api\src\upload\company-legalitas\company-legalitas-upload.module.ts
//==============================================================================

import { Module } from '@nestjs/common';
import { CompanyLegalitasUploadController } from './company-legalitas-upload.controller';
import { CompanyLegalitasUploadService } from './company-legalitas-upload.service';

@Module({
  controllers: [CompanyLegalitasUploadController],
  providers: [CompanyLegalitasUploadService],
})
export class CompanyLegalitasUploadModule {}