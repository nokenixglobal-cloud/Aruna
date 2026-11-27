//========================================================================
// apps\api\src\upload\system-account\system-account-upload.controller.ts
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
import { memoryStorage } from "multer";
import sharp from "sharp";

import { AdminGuard } from "../../system/guards/admin.guard";
import { SystemAccountUploadService } from "./system-account-upload.service";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

@Controller("upload")
@UseGuards(AdminGuard)
export class SystemAccountUploadController {
  constructor(private readonly uploadService: SystemAccountUploadService) {}

  @Post("bank-logo")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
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
      await sharp(file.buffer).metadata();
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }

    const uploaded = await this.uploadService.uploadLogo(file, "logo-banks");
    return {
      success: true,
      path: uploaded.path,
      url: uploaded.path,
    };
  }
}
