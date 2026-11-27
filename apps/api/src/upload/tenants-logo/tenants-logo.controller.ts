//=====================================================================
// apps\api\src\upload\tenants-logo\tenants-logo.controller.ts
//=====================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { memoryStorage } from 'multer';
import sharp from 'sharp';

import { TenantsLogoService } from './tenants-logo.service';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

@Controller('upload/tenants-logo')
export class TenantsLogoController {
  constructor(private readonly service: TenantsLogoService) {}

  @Post()
  @UseGuards(AuthGuard('jwt-user'))
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 3 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!IMAGE_TYPES.includes(file.mimetype)) {
          return cb(new BadRequestException('Format file tidak diizinkan'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadLogo(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException('File tidak ditemukan');

    const tenantId = req.user?.tenant_id;
    if (!tenantId)
      throw new BadRequestException('Tenant tidak terautentikasi');

    // 🔍 Validasi benar-benar image
    try {
      await sharp(file.buffer).metadata();
    } catch {
      throw new BadRequestException('File bukan gambar valid');
    }

    return this.service.handleUpload(file, tenantId);
  }
}
