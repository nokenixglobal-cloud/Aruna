//==============================================================
// population-upload.controller.ts
// FINAL - QUERY PARAM + NAMA FILE RAPI
//==============================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Query,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { DataSource } from 'typeorm';
import * as fs from 'fs';

import { PopulationUploadService } from './population-upload.service';

@Controller('upload/population-media')
export class PopulationUploadController {
  constructor(
    private readonly service: PopulationUploadService,
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const type =
            (req.query?.type as string) || 'image';

          const folderMap = {
            document: 'documents',
            image: 'images',
            gallery: 'gallery',
            video: 'videos',
          };

          const folder =
            folderMap[type] || 'images';

          const fullPath = join(
            process.cwd(),
            'uploads',
            'population',
            folder,
          );

          if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, {
              recursive: true,
            });
          }

          cb(null, fullPath);
        },

        filename: (req, file, cb) => {
          const batchId =
            (req.query?.batchId as string) ||
            'temp';

          const ext = extname(
            file.originalname,
          );

          cb(
            null,
            `population-${batchId}-${Date.now()}${ext}`,
          );
        },
      }),

      limits: {
        fileSize:
          100 * 1024 * 1024,
      },
    }),
  )
  async upload(
    @UploadedFile()
    file: Express.Multer.File,

    @Query('batchId')
    batchId: string,

    @Query('type')
    type: string,
  ) {
    if (!file)
      throw new BadRequestException(
        'File kosong',
      );

    if (!batchId)
      throw new BadRequestException(
        'batchId wajib',
      );

    const folderMap = {
      document:
        'documents',
      image:
        'images',
      gallery:
        'gallery',
      video:
        'videos',
    };

    const fieldMap = {
      document:
        'document_url',
      image:
        'image_url',
      video:
        'video_url',
    };

    const folder =
      folderMap[type] ||
      'population/images';

    const url =
      this.service.getPublicUrl(
        folder,
        file.filename,
      );

    if (fieldMap[type]) {
      await this.dataSource.query(
        `
        UPDATE production.population_batches
        SET ${fieldMap[type]} = $1
        WHERE id = $2
        `,
        [url, batchId],
      );
    }

    if (type === 'gallery') {
      await this.dataSource.query(
        `
        UPDATE production.population_batches
        SET gallery =
          COALESCE(gallery,'[]'::jsonb)
          || to_jsonb($1::text)
        WHERE id = $2
        `,
        [url, batchId],
      );
    }

    return {
      success: true,
      message:
        'Upload berhasil',
      url,
      refresh: true,
    };
  }
}