//=========================================================================
// D:\aruna\apps\api\src\settings\system\controllers\branding.controller.ts
//=========================================================================

import { Controller, Get, Post, Body, UseInterceptors, UploadedFile } from '@nestjs/common';
import { BrandingService } from '../services/branding.service';
import { UpdateBrandingDto } from '../dto/branding.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@Controller('pengaturan/system/branding')
export class BrandingController {
  constructor(private readonly service: BrandingService) {}

  @Get()
  async getBranding() {
    return this.service.getBranding();
  }

  @Post('update')
  async updateBranding(@Body() dto: UpdateBrandingDto) {
    return this.service.updateBranding(dto);
  }

  @Post('logo')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/system/branding',
        filename: (req, file, cb) => {
          const ext = file.originalname.split('.').pop();
          cb(null, `logo-${Date.now()}.${ext}`);
        },
      }),
    }),
  )
  async updateLogo(@UploadedFile() file: Express.Multer.File) {
    return this.service.updateLogo(file);
  }

  @Post('favicon')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/system/branding',
        filename: (req, file, cb) => {
          const ext = file.originalname.split('.').pop();
          cb(null, `favicon-${Date.now()}.${ext}`);
        },
      }),
    }),
  )
  async updateFavicon(@UploadedFile() file: Express.Multer.File) {
    return this.service.updateFavicon(file);
  }
}
