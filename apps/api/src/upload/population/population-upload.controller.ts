//==============================================================
// apps\api\src\upload\population\population-upload.controller.ts
//==============================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import * as fs from 'node:fs';
import { promises as fsPromises } from 'node:fs';

import { PopulationUploadService } from './population-upload.service';

const populationStagingDirectory = join(tmpdir(), 'aruna-population-upload');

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
        destination: (_req, _file, cb) => {
          fs.mkdirSync(populationStagingDirectory, { recursive: true });
          cb(null, populationStagingDirectory);
        },

        filename: (_req, file, cb) => {
          const extension = extname(file.originalname).toLowerCase();
          cb(null, `population-${randomUUID()}${extension}`);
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
    try {
      if (!file) throw new BadRequestException('File kosong');
      if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(String(batchId ?? ''))) {
        throw new BadRequestException('batchId tidak valid');
      }

      const folderMap: Record<string, string> = {
        document: 'documents',
        image: 'images',
        gallery: 'gallery',
        video: 'videos',
      };
      const fieldMap: Record<string, string> = {
        document: 'document_url',
        image: 'image_url',
        video: 'video_url',
      };
      const normalizedType = String(type ?? '').toLowerCase();
      const folder = Object.prototype.hasOwnProperty.call(folderMap, normalizedType)
        ? folderMap[normalizedType]
        : undefined;
      if (!folder) throw new BadRequestException('Jenis media populasi tidak valid.');
      const extension = extname(file.originalname).toLowerCase();
      if (!/^\.[a-z0-9]{1,10}$/.test(extension)) {
        throw new BadRequestException('Ekstensi file tidak valid.');
      }

      const url = await this.service.upload(folder, file.filename, file);
      const databaseColumn = Object.prototype.hasOwnProperty.call(fieldMap, normalizedType)
        ? fieldMap[normalizedType]
        : undefined;
      if (databaseColumn) {
        const currentRows = await this.dataSource.query(
          `SELECT ${databaseColumn} AS old_url FROM production.population_batches WHERE id=$1::uuid LIMIT 1`,
          [batchId],
        );
        const updatedRows = await this.dataSource.query(
          `UPDATE production.population_batches SET ${databaseColumn}=$1 WHERE id=$2::uuid RETURNING id`,
          [url, batchId],
        );
        if (!updatedRows.length) {
          await this.service.deletePublicUrl(url).catch(() => undefined);
          throw new NotFoundException('Batch populasi tidak ditemukan.');
        }
        const oldUrl = currentRows[0]?.old_url;
        if (oldUrl && oldUrl !== url) {
          await this.service.deletePublicUrl(oldUrl).catch((error) => {
            console.warn('Gagal menghapus media populasi lama dari S3:', error);
          });
        }
      }

      if (normalizedType === 'gallery') {
        const updatedRows = await this.dataSource.query(
          `UPDATE production.population_batches
           SET gallery=COALESCE(gallery,'[]'::jsonb) || to_jsonb($1::text)
           WHERE id=$2::uuid RETURNING id`,
          [url, batchId],
        );
        if (!updatedRows.length) {
          await this.service.deletePublicUrl(url).catch(() => undefined);
          throw new NotFoundException('Batch populasi tidak ditemukan.');
        }
      }

      return { success: true, message: 'Upload berhasil', url, refresh: true };
    } finally {
      if (file?.path) {
        await fsPromises.unlink(file.path).catch((error: any) => {
          if (error?.code !== 'ENOENT') console.warn('Gagal membersihkan file staging populasi:', error);
        });
      }
    }
  }
}
