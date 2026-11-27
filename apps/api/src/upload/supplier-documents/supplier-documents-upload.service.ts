//===========================================================================
// apps/api/src/upload/supplier-documents/supplier-documents-upload.service.ts
//===========================================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class SupplierDocumentsUploadService {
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

  private normalizeSupplierId(supplierId: string) {
    const normalized = supplierId.replace(/[^a-zA-Z0-9_-]/g, '_');
    if (!normalized) throw new BadRequestException('supplierId tidak valid.');
    return normalized;
  }

  private getExtension(file: Express.Multer.File) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('File upload tidak memiliki data.');
    }

    const extension = path.extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      '.pdf': ['application/pdf'],
      '.doc': ['application/msword'],
      '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      '.xls': ['application/vnd.ms-excel'],
      '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
      '.jpg': ['image/jpeg', 'image/jpg'],
      '.jpeg': ['image/jpeg', 'image/jpg'],
      '.png': ['image/png'],
    };
    if (!allowedTypes[extension]?.includes(file.mimetype)) {
      throw new BadRequestException('Format file tidak sesuai atau tidak didukung.');
    }
    return extension;
  }

  private createFilename(supplierId: string, file: Express.Multer.File) {
    const extension = this.getExtension(file);
    return `supplier-doc-${supplierId}-${randomUUID()}-${Date.now()}${extension}`;
  }

  private async uploadOne(supplierId: string, file: Express.Multer.File) {
    const filename = this.createFilename(supplierId, file);
    const key = `documents-supplier/${filename}`;
    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype === 'image/jpg' ? 'image/jpeg' : file.mimetype,
        CacheControl: 'private, max-age=3600',
      }),
    );
    return {
      filename,
      key,
      url: `/uploads/documents-supplier/${filename}`,
    };
  }

  async handleUpload(
    supplierId: string,
    file: Express.Multer.File,
  ) {
    if (!supplierId) throw new BadRequestException('supplierId wajib diisi.');
    if (!file) throw new BadRequestException('File tidak ditemukan.');

    const safeSupplierId = this.normalizeSupplierId(supplierId);
    const uploaded = await this.uploadOne(safeSupplierId, file);
    return {
      supplierId,
      fileName: uploaded.filename,
      filePath: `uploads/documents-supplier/${uploaded.filename}`,
      url: uploaded.url,
    };
  }

  private async listSupplierDocumentKeys(supplierId: string) {
    const prefix = `documents-supplier/supplier-doc-${supplierId}-`;
    const keys: string[] = [];
    let continuationToken: string | undefined;

    do {
      const page = await this.getS3Client().send(
        new ListObjectsV2Command({
          Bucket: this.getS3Bucket(),
          Prefix: prefix,
          ContinuationToken: continuationToken,
        }),
      );
      for (const item of page.Contents ?? []) {
        if (item.Key) keys.push(item.Key);
      }
      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (continuationToken);

    return keys;
  }

  private async deleteKeys(keys: string[]) {
    for (let offset = 0; offset < keys.length; offset += 1000) {
      const batch = keys.slice(offset, offset + 1000);
      await this.getS3Client().send(
        new DeleteObjectsCommand({
          Bucket: this.getS3Bucket(),
          Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
        }),
      );
    }
  }

  async replaceDocuments(
    supplierId: string,
    files: Express.Multer.File[],
  ) {
    if (!supplierId) throw new BadRequestException('supplierId wajib diisi.');
    if (!files?.length) throw new BadRequestException('File tidak ditemukan.');

    const safeSupplierId = this.normalizeSupplierId(supplierId);
    const oldKeys = await this.listSupplierDocumentKeys(safeSupplierId);
    const uploaded: Array<{ filename: string; key: string; url: string }> = [];
    try {
      for (const file of files) {
        if (!file) continue;
        uploaded.push(await this.uploadOne(safeSupplierId, file));
      }
    } catch (error) {
      try {
        await this.deleteKeys(uploaded.map((item) => item.key));
      } catch (cleanupError: any) {
        console.error('[SUPPLIER S3] Gagal membersihkan upload parsial:', cleanupError?.message);
      }
      throw error;
    }

    try {
      await this.deleteKeys(oldKeys);
    } catch (error: any) {
      console.error('[SUPPLIER S3] Gagal menghapus dokumen lama:', error?.message);
    }

    return {
      supplierId,
      files: uploaded.map((item) => item.filename),
      urls: uploaded.map((item) => item.url),
    };
  }
}
