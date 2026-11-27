//============================================================
// apps\api\src\upload\unit-logo\unit-logo.service.ts
//============================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { extname } from "path";

@Injectable()
export class UnitLogoUploadService {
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

  async upload(
    file: Express.Multer.File,
    unitUuid: string,
    folder: "unit-logo" | "unit-banner",
  ) {
    if (!file?.buffer?.length) throw new BadRequestException("File tidak ditemukan.");
    if (!/^[a-f0-9-]{36}$/i.test(unitUuid)) {
      throw new BadRequestException("unit_uuid tidak valid.");
    }

    const extension = extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      ".png": ["image/png"],
      ".jpg": ["image/jpeg", "image/jpg"],
      ".jpeg": ["image/jpeg", "image/jpg"],
      ".webp": ["image/webp"],
    };
    if (!allowedTypes[extension]?.includes(file.mimetype)) {
      throw new BadRequestException("Format gambar harus PNG, JPG, JPEG, atau WebP.");
    }

    const filename = `${unitUuid}${extension}`;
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
      url: this.buildFileUrl(folder, filename),
    };
  }

  buildFileUrl(folder: string, filename: string) {
    return `/uploads/${folder}/${filename}`;
  }
}
