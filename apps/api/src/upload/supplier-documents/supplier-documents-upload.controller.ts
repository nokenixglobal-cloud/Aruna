//===========================================================================
// apps/api/src/upload/supplier-documents/supplier-documents-upload.controller.ts
//===========================================================================

import {
  BadRequestException,
  Controller,
  Param,
  Post,
  UploadedFiles,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';

import { AuthGuard } from '@nestjs/passport';
import { memoryStorage } from 'multer';

import { SupplierDocumentsUploadService } from './supplier-documents-upload.service';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
];

const uploadOptions = {
  storage: memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (
    req: any,
    file: Express.Multer.File,
    cb: (
      error: any,
      acceptFile: boolean,
    ) => void,
  ) => {
    if (
      !ALLOWED_MIME_TYPES.includes(
        file.mimetype,
      )
    ) {
      return cb(
        new BadRequestException(
          'Tipe file tidak diizinkan',
        ),
        false,
      );
    }

    cb(null, true);
  },
};

@UseGuards(AuthGuard('jwt-user'))
@Controller('upload/supplier-documents')
export class SupplierDocumentsUploadController {
  constructor(
    private readonly service: SupplierDocumentsUploadService,
  ) {}

  @Post(':supplierId')
  @UseInterceptors(
    FileInterceptor(
      'file',
      uploadOptions,
    ),
  )
  async upload(
    @Param('supplierId')
    supplierId: string,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!supplierId) {
      throw new BadRequestException(
        'supplierId wajib diisi',
      );
    }

    if (!file) {
      throw new BadRequestException(
        'File wajib diupload',
      );
    }

    return this.service.handleUpload(
      supplierId,
      file,
    );
  }

  @Post(':supplierId/replace')
  @UseInterceptors(
    FilesInterceptor(
      'files',
      20,
      uploadOptions,
    ),
  )
  async replace(
    @Param('supplierId')
    supplierId: string,

    @UploadedFiles()
    files: Express.Multer.File[],
  ) {
    if (!supplierId) {
      throw new BadRequestException(
        'supplierId wajib diisi',
      );
    }

    if (
      !files ||
      files.length === 0
    ) {
      throw new BadRequestException(
        'Minimal satu file wajib diupload',
      );
    }

    return this.service.replaceDocuments(
      supplierId,
      files,
    );
  }
}