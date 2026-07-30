//==============================================================================
// apps\api\src\upload\company-legalitas\company-legalitas-upload.controller.ts
//==============================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CompanyLegalitasUploadService } from './company-legalitas-upload.service';

@Controller('upload/company-legalitas')
export class CompanyLegalitasUploadController {
  constructor(
    private readonly service: CompanyLegalitasUploadService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) {
    return this.service.handleUpload(file);
  }
}