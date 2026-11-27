//=========================================================
// apps\api\src\upload\tenants-logo\tenants-logo.service.ts
//=========================================================

import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { extname } from 'path';

@Injectable()
export class TenantsLogoService {
  private s3Client: S3Client | null = null;

  private getS3Client() {
    if (this.s3Client) return this.s3Client;
    const region = process.env.AWS_REGION?.trim();
    if (!region) throw new InternalServerErrorException('AWS_REGION wajib diisi.');
    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) throw new InternalServerErrorException('AWS_S3_BUCKET wajib diisi.');
    return bucket;
  }

  async handleUpload(file: Express.Multer.File, tenantId: string) {
    // ================= BASIC VALIDATION =================
    if (!file?.buffer?.length) throw new BadRequestException('File tidak ditemukan');
    if (!tenantId) throw new BadRequestException('Tenant tidak valid');

    const extension = extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      '.png': ['image/png'],
      '.jpg': ['image/jpeg', 'image/jpg'],
      '.jpeg': ['image/jpeg', 'image/jpg'],
      '.webp': ['image/webp'],
    };
    if (!allowedTypes[extension]?.includes(file.mimetype)) {
      throw new BadRequestException('Format logo harus PNG, JPG, JPEG, atau WebP.');
    }

    const filename = `tenant-${tenantId}${extension}`;
    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `tenants-logo/${filename}`,
        Body: file.buffer,
        ContentType: file.mimetype === 'image/jpg' ? 'image/jpeg' : file.mimetype,
        CacheControl: 'private, max-age=3600',
      }),
    );

    // ================= CACHE BUST =================
    const version = Date.now();

    return {
      url: `/uploads/tenants-logo/${filename}?v=${version}`,
      filename,
    };
  }
}
