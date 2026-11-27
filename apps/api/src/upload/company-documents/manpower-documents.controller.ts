//===========================================================================
// apps\api\src\upload\company-documents\manpower-documents.controller.ts
//===========================================================================

import {
  Controller,
  Post,
  Get,
  UploadedFile,
  UseInterceptors,
  Param,
  UseGuards,
  BadRequestException,
  ForbiddenException,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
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

  private getCompanyId(req: Request) {
    const companyId = (req.user as any)?.company_id;
    if (!companyId) throw new ForbiddenException('Akses company tidak tersedia');
    return String(companyId);
  }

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
    @Req() req: Request,
    @Param('manpowerId') manpowerId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!manpowerId) {
      throw new BadRequestException('manpowerId wajib diisi');
    }

    if (!file) {
      throw new BadRequestException('File wajib diupload');
    }

    return this.service.save(this.getCompanyId(req), manpowerId, file);
  }

  @Get(':manpowerId/:documentId/file')
  async file(
    @Req() req: Request,
    @Param('manpowerId') manpowerId: string,
    @Param('documentId') documentId: string,
    @Res() res: Response,
  ) {
    const { doc, body } = await this.service.getFile(this.getCompanyId(req), manpowerId, documentId);
    const previewable = doc.mime === 'application/pdf' || doc.mime.startsWith('image/');
    const disposition = previewable ? 'inline' : 'attachment';
    res.setHeader('Content-Type', doc.mime || 'application/octet-stream');
    res.setHeader('Content-Length', String(doc.size));
    res.setHeader('Content-Disposition', `${disposition}; filename*=UTF-8''${encodeURIComponent(doc.filename)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    body.on('error', (error) => res.destroy(error as Error));
    return body.pipe(res);
  }
}
