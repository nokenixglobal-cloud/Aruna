//==============================================================================
// apps\api\src\upload\company-legalitas\company-legalitas-upload.service.ts
//==============================================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class CompanyLegalitasUploadService {
  private s3Client: S3Client | null = null;

  private getS3Client() {
    if (this.s3Client) return this.s3Client;

    const region = process.env.AWS_REGION?.trim();
    if (!region) {
      throw new InternalServerErrorException('AWS_REGION wajib diisi.');
    }

    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) {
      throw new InternalServerErrorException('AWS_S3_BUCKET wajib diisi.');
    }

    return bucket;
  }

  async handleUpload(file: Express.Multer.File) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('File tidak ditemukan atau kosong.');
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
    };
    if (!allowedTypes[ext] || file.mimetype !== allowedTypes[ext]) {
      throw new BadRequestException(
        'Format file harus PDF, JPG, PNG, atau WebP.',
      );
    }

    const filename = `legalitas-doc-${randomUUID()}-${Date.now()}${ext}`;
    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `company-legalitas/${filename}`,
        Body: file.buffer,
        ContentType: allowedTypes[ext],
        CacheControl: 'private, max-age=3600',
      }),
    );

    return {
      fileName: filename,
      filePath: `uploads/company-legalitas/${filename}`,
      url: `/uploads/company-legalitas/${filename}`,
    };
  }
}
