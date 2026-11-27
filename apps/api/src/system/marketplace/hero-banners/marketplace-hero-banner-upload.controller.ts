import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { AdminGuard } from "../../guards/admin.guard";
import { S3ObjectStorageService } from "../../../upload/s3-object-storage.service";

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

@Controller("system/marketplace/hero-banners")
@UseGuards(AdminGuard)
export class MarketplaceHeroBannerUploadController {
  constructor(private readonly s3Storage: S3ObjectStorageService) {}

  @Post("upload")
  @UseInterceptors(FileInterceptor("file", {
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      if (!allowedTypes[file.mimetype]) return callback(new BadRequestException("Format gambar harus JPG, PNG, atau WEBP."), false);
      callback(null, true);
    },
  }))
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file?.buffer) throw new BadRequestException("Pilih gambar banner terlebih dahulu.");
    try {
      const metadata = await sharp(file.buffer).metadata();
      if (!metadata.width || !metadata.height) throw new Error("Invalid image dimensions");
    } catch {
      throw new BadRequestException("File yang dipilih bukan gambar valid.");
    }
    const extension = allowedTypes[file.mimetype];
    const filename = `${randomUUID()}${extension}`;
    await this.s3Storage.put(`marketplace-banners/${filename}`, file.buffer, file.mimetype);
    return { success: true, url: `/uploads/marketplace-banners/${filename}` };
  }
}
