//==================================================================
// apps\api\src\upload\system-account\system-account-upload.service.ts
//==================================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import * as path from "path";
import { randomUUID } from "crypto";

@Injectable()
export class SystemAccountUploadService {
  private s3Client: S3Client | null = null;

  private getS3Client() {
    if (this.s3Client) return this.s3Client;
    const region = process.env.AWS_REGION?.trim();
    if (!region) throw new InternalServerErrorException("AWS_REGION wajib diisi.");
    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) throw new InternalServerErrorException("AWS_S3_BUCKET wajib diisi.");
    return bucket;
  }

  async uploadLogo(
    file: Express.Multer.File,
    folder: "logo-banks" | "system-accounts" = "system-accounts",
  ) {
    if (!file?.buffer?.length) throw new BadRequestException("File logo tidak ditemukan.");

    const extension = path.extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      ".png": ["image/png"],
      ".jpg": ["image/jpeg", "image/jpg"],
      ".jpeg": ["image/jpeg", "image/jpg"],
      ".webp": ["image/webp"],
    };
    if (!allowedTypes[extension]?.includes(file.mimetype)) {
      throw new BadRequestException("Format logo harus PNG, JPG, JPEG, atau WebP.");
    }

    const filenamePrefix = folder === "logo-banks" ? "bank" : "system-account";
    const filename = `${filenamePrefix}-${randomUUID()}-${Date.now()}${extension}`;
    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `${folder}/${filename}`,
        Body: file.buffer,
        ContentType: file.mimetype === "image/jpg" ? "image/jpeg" : file.mimetype,
        CacheControl: "private, max-age=3600",
      }),
    );

    return {
      filename,
      path: `/uploads/${folder}/${filename}`,
    };
  }
}
