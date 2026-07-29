//===========================================================================
// D:\aruna\apps\api\src\upload\company-documents\manpower-documents.controller.ts
//===========================================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Param,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';

import { manpowerStorage } from './storage/manpower.storage';
import { ManpowerDocumentsService } from './manpower-documents.service';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
];

@UseGuards(AuthGuard('jwt-user'))
@Controller('company/manpower/documents')
export class ManpowerDocumentsController {
  constructor(private readonly service: ManpowerDocumentsService) {}

  @Post(':manpowerId')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: manpowerStorage,
      limits: { fileSize: 5 * 1024 * 1024 }, // 🔒 Max 5MB
      fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Tipe file tidak diizinkan'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  upload(
    @Param('manpowerId') manpowerId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!manpowerId) {
      throw new BadRequestException('manpowerId wajib diisi');
    }

    if (!file) {
      throw new BadRequestException('File wajib diupload');
    }

    return this.service.save(manpowerId, file);
  }
}
