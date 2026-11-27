import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { CompanyGuard } from '../../system/guards/company.guard';
import { CompanyDocumentsService } from './company-documents.service';
import type { CompanyDocument } from './entities/company-document.entity';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { S3ObjectStorageService } from '../../upload/s3-object-storage.service';

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
]);

@UseGuards(AuthGuard('jwt-user'), CompanyGuard)
@Controller('company/documents')
export class CompanyDocumentsController {
  constructor(
    private readonly service: CompanyDocumentsService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  @Get()
  list(@Req() req: any, @Query('category') category?: string, @Query('search') search?: string) {
    return this.service.list(req.companyId, category, search);
  }

  @Post()
  create(@Req() req: any, @Body() body: Partial<CompanyDocument>) {
    return this.service.create(req.companyId, body);
  }

  @Put(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: Partial<CompanyDocument>) {
    return this.service.update(req.companyId, id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.service.remove(req.companyId, id);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE } }))
  async upload(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) throw new BadRequestException('Pilih file dokumen terlebih dahulu.');
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) throw new BadRequestException('Format yang didukung: PDF, Word, Excel, PowerPoint, JPG, atau PNG.');
    const companyId = String(req.companyId);
    const extension = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 12);
    const filename = `${randomUUID()}${extension}`;
    await this.s3Storage.put(`company-documents/${companyId}/${filename}`, file.buffer, file.mimetype);
    return {
      file_url: `/uploads/company-documents/${companyId}/${filename}`,
      original_filename: path.basename(file.originalname).slice(0, 255),
      mime_type: file.mimetype,
      file_size: file.size,
    };
  }
}
