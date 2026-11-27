//===============================================================================
// apps\api\src\upload\anggota-documents\anggota-documents.controller.ts
//===============================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Body,
  InternalServerErrorException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import * as path from "path";

@Controller("upload/anggota")
export class AnggotaDocumentsController {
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

  @Post("file")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),

      fileFilter: (req, file, cb) => {
        const allowed = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
          "application/pdf",
        ];

        if (!allowed.includes(file.mimetype)) {
          return cb(new BadRequestException("Format file tidak didukung"), false);
        }

        cb(null, true);
      },

      limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body("anggota_id") anggotaId?: string,
  ) {
    if (!file?.buffer?.length) {
      throw new BadRequestException("File wajib diupload.");
    }

    const extension = path.extname(file.originalname).toLowerCase();
    const allowedTypes: Record<string, string[]> = {
      ".jpg": ["image/jpeg", "image/jpg"],
      ".jpeg": ["image/jpeg", "image/jpg"],
      ".png": ["image/png"],
      ".webp": ["image/webp"],
      ".pdf": ["application/pdf"],
    };
    if (!allowedTypes[extension]?.includes(file.mimetype)) {
      throw new BadRequestException("Format file tidak didukung.");
    }

    const safeAnggotaId = (anggotaId || "temp").replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `anggota_${safeAnggotaId}_${randomUUID()}${extension}`;
    const contentType = file.mimetype === "image/jpg" ? "image/jpeg" : file.mimetype;

    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `anggota-documents/${filename}`,
        Body: file.buffer,
        ContentType: contentType,
        CacheControl: "private, max-age=3600",
      }),
    );

    return {
      url: `/uploads/anggota-documents/${filename}`,
    };
  }
}
