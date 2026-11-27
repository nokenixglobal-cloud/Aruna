//======================================================
// apps/api/src/upload/cash-account/cash-account-upload.service.ts
//======================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import * as path from "path";
import {
  Express,
} from "express";

@Injectable()
export class CashAccountUploadService {
  private s3Client: S3Client | null = null;

  private getS3Client() {
    if (this.s3Client) return this.s3Client;

    const region = process.env.AWS_REGION?.trim();
    if (!region) {
      throw new InternalServerErrorException("AWS_REGION wajib diisi.");
    }

    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) {
      throw new InternalServerErrorException("AWS_S3_BUCKET wajib diisi.");
    }

    return bucket;
  }

  async createResponse(
    file: Express.Multer.File,
  ) {
    if (!file?.buffer?.length) {
      throw new BadRequestException("File upload tidak memiliki data.");
    }

    const allowedTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
      ".gif": "image/gif",
    };
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes[extension] !== file.mimetype) {
      throw new BadRequestException(
        "File harus berupa gambar JPG, PNG, WebP, atau GIF.",
      );
    }

    const filename = `cash-${Date.now()}-${randomUUID()}${extension}`;
    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `cash-account/${filename}`,
        Body: file.buffer,
        ContentType: allowedTypes[extension],
        CacheControl: "private, max-age=3600",
      }),
    );

    const baseUrl =
      process.env.API_PUBLIC_URL ||
      "http://localhost:4000";

    const url =
      `${baseUrl}/uploads/cash-account/${filename}`;

    return {
      success: true,

      url,

      filename,

      originalName:
        file.originalname,

      mimeType:
        file.mimetype,

      size:
        file.size,
    };
  }
}
