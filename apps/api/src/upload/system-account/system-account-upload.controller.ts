//========================================================================
// D:\aruna\apps\api\src\upload\system-account\system-upload.controller.ts
//========================================================================

import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname, join } from "path";
import * as fs from "fs";
import sharp from "sharp";

import { AdminGuard } from "../../system/admin/admin.guard";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const uploadDir = join(process.cwd(), "uploads/logo-banks");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

@Controller("upload")
@UseGuards(AdminGuard)
export class SystemAccountUploadController {
  @Post("bank-logo")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_, file, cb) => {
          const unique = Date.now() + extname(file.originalname);
          cb(null, `bank-${unique}`);
        },
      }),
      limits: { fileSize: 3 * 1024 * 1024 }, // 🔒 Max 3MB
      fileFilter: (_req, file, cb) => {
        if (!IMAGE_TYPES.includes(file.mimetype)) {
          return cb(new BadRequestException("Format file tidak diizinkan"), false);
        }
        cb(null, true);
      },
    })
  )
  async uploadBankLogo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException("File wajib diupload");

    // 🔍 Validasi benar-benar image
    try {
      await sharp(file.path).metadata();
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }

    return {
      success: true,
      path: `/uploads/logo-banks/${file.filename}`,
      url: `/uploads/logo-banks/${file.filename}`,
    };
  }
}
