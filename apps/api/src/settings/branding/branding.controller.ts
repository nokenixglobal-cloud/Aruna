//=========================================================================
// apps\api\src\settings\system\controllers\branding.controller.ts
//=========================================================================

import { BadRequestException, Controller, Get, Post, Body, UseInterceptors, UploadedFile } from '@nestjs/common';
import { BrandingService } from './branding.service';
import { UpdateBrandingDto } from './dto/branding.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname } from 'path';
import { S3ObjectStorageService } from '../../upload/s3-object-storage.service';

@Controller('pengaturan/system/branding')
export class BrandingController {
  constructor(
    private readonly service: BrandingService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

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
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async updateLogo(@UploadedFile() file: Express.Multer.File) {
    if (!file?.buffer?.length || !/^image\/(png|jpeg|webp)$/.test(file.mimetype)) throw new BadRequestException('Pilih file logo PNG, JPG, atau WebP.');
    const extension = extname(file.originalname).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".webp"].includes(extension)) throw new BadRequestException('Ekstensi logo tidak didukung.');
    const filename = `logo-${randomUUID()}${extension}`;
    const key = `system/branding/${filename}`;
    await this.s3Storage.put(key, file.buffer, file.mimetype);
    return this.service.updateLogo(`/uploads/${key}`);
  }

  @Post('favicon')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async updateFavicon(@UploadedFile() file: Express.Multer.File) {
    if (!file?.buffer?.length || !/^image\/(png|jpeg|webp)$/.test(file.mimetype)) throw new BadRequestException('Pilih favicon PNG, JPG, atau WebP.');
    const extension = extname(file.originalname).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".webp"].includes(extension)) throw new BadRequestException('Ekstensi favicon tidak didukung.');
    const filename = `favicon-${randomUUID()}${extension}`;
    const key = `system/branding/${filename}`;
    await this.s3Storage.put(key, file.buffer, file.mimetype);
    return this.service.updateFavicon(`/uploads/${key}`);
  }
}
