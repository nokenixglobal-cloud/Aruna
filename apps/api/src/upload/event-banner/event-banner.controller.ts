//=====================================================================
// D:\aruna\apps\api\src\upload\event-banner\event-banner.controller.ts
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
import { diskStorage } from "multer";
import { extname, join } from "path";
import * as fs from "fs";
import sharp from "sharp";
import { AuthGuard } from "@nestjs/passport";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const uploadDir = join(process.cwd(), "uploads/event-banner");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

@Controller("upload/event-banner")
@UseGuards(AuthGuard("jwt-user"))
export class EventBannerController {
  @Post()
  @UseInterceptors(
    FilesInterceptor("banner", 5, { // ← maksimal 5 file
      storage: diskStorage({
        destination: uploadDir,
        filename: (_, file, cb) => {
          const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
          cb(null, `event-${unique}${extname(file.originalname)}`);
        },
      }),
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
        await sharp(file.path).metadata();
      } catch {
        throw new BadRequestException(`File ${file.originalname} bukan gambar valid`);
      }
    }

    return {
      urls: files.map((f) => `/uploads/event-banner/${f.filename}`),
    };
  }
}
