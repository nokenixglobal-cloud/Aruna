//=====================================================================
// apps\api\src\upload\event-banner\event-banner.controller.ts
//=====================================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { extname } from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { AuthGuard } from "@nestjs/passport";
import { S3ObjectStorageService } from "../s3-object-storage.service";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

@Controller("upload/event-banner")
@UseGuards(AuthGuard("jwt-user"))
export class EventBannerController {
  constructor(private readonly s3Storage: S3ObjectStorageService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor("banner", 5, { // ← maksimal 5 file
      storage: memoryStorage(),
      limits: { fileSize: 300 * 1024 }, // 300KB per file
      fileFilter: (_, file, cb) => {
        if (!IMAGE_TYPES.includes(file.mimetype)) {
          return cb(new BadRequestException("Format file tidak diizinkan"), false);
        }
        cb(null, true);
      },
    }),
  )
  async upload(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException("File wajib diupload");
    }

    // Validasi benar-benar gambar
    for (const file of files) {
      try {
        await sharp(file.buffer).metadata();
      } catch {
        throw new BadRequestException(`File ${file.originalname} bukan gambar valid`);
      }
    }

    const urls: string[] = [];
    for (const file of files) {
      const extension = extname(file.originalname).toLowerCase();
      if (![".png", ".jpg", ".jpeg", ".webp"].includes(extension)) throw new BadRequestException("Ekstensi banner tidak didukung");
      const filename = `event-${randomUUID()}${extension}`;
      await this.s3Storage.put(`event-banner/${filename}`, file.buffer, file.mimetype);
      urls.push(`/uploads/event-banner/${filename}`);
    }

    return {
      urls,
    };
  }
}
