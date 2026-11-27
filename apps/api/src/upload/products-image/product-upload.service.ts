//======================================================================
// apps/api/src/upload/products-image/product-upload.service.ts
//======================================================================

import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import * as path from "path";

@Injectable()
export class ProductUploadService {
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

  private getFileExtension(file: Express.Multer.File, kind: "image" | "video" | "media") {
    if (!file?.buffer?.length) throw new BadRequestException("File upload tidak memiliki data.");
    const extension = path.extname(file.originalname).toLowerCase();
    const mimeByExtension: Record<string, string[]> = {
      ".png": ["image/png"],
      ".jpg": ["image/jpeg", "image/jpg"],
      ".jpeg": ["image/jpeg", "image/jpg"],
      ".webp": ["image/webp"],
      ".mp4": ["video/mp4"],
      ".webm": ["video/webm"],
      ".mov": ["video/quicktime"],
      ".avi": ["video/x-msvideo"],
    };
    const isImage = [".png", ".jpg", ".jpeg", ".webp"].includes(extension);
    const isVideo = [".mp4", ".webm", ".mov", ".avi"].includes(extension);
    if (
      !mimeByExtension[extension]?.includes(file.mimetype) ||
      (kind === "image" && !isImage) ||
      (kind === "video" && !isVideo) ||
      (kind === "media" && !isImage && !isVideo)
    ) {
      throw new BadRequestException("Format file tidak sesuai atau tidak didukung.");
    }
    return extension;
  }

  private async uploadFile(folder: string, file: Express.Multer.File, kind: "image" | "video" | "media" = "media") {
    const extension = this.getFileExtension(file, kind);
    const filename = `${randomUUID()}${extension}`;
    await this.getS3Client().send(new PutObjectCommand({
      Bucket: this.getS3Bucket(),
      Key: `${folder}/${filename}`,
      Body: file.buffer,
      ContentType: file.mimetype === "image/jpg" ? "image/jpeg" : file.mimetype,
      CacheControl: "private, max-age=3600",
    }));
    return { filename, url: `/uploads/${folder}/${filename}` };
  }

  uploadImage(file: Express.Multer.File) {
    return this.uploadFile("products-image", file, "image");
  }

  uploadVideo(file: Express.Multer.File) {
    return this.uploadFile("products-video", file, "video");
  }

  uploadAssembledMedia(file: Express.Multer.File) {
    return this.uploadFile("products-assembled", file, "media");
  }

  async uploadImages(files: Express.Multer.File[]) {
    const uploaded: Array<{ filename: string; url: string }> = [];
    try {
      for (const file of files) uploaded.push(await this.uploadImage(file));
      return uploaded;
    } catch (error) {
      await Promise.all(uploaded.map((item) => this.deleteByUrl(item.url)));
      throw error;
    }
  }

  async uploadAssembledMediaFiles(files: Express.Multer.File[]) {
    const uploaded: Array<{ filename: string; url: string }> = [];
    try {
      for (const file of files) uploaded.push(await this.uploadAssembledMedia(file));
      return uploaded;
    } catch (error) {
      await Promise.all(uploaded.map((item) => this.deleteByUrl(item.url)));
      throw error;
    }
  }

  getImagePublicUrl(filename: string) {
    return `/uploads/products-image/${filename}`;
  }

  getVideoPublicUrl(filename: string) {
    return `/uploads/products-video/${filename}`;
  }

  async deleteImageByUrl(url?: string | null) {
    return this.deleteByUrl(url, "products-image");
  }

  async deleteVideoByUrl(url?: string | null) {
    return this.deleteByUrl(url, "products-video");
  }

  async deleteAssembledMediaByUrl(url?: string | null) {
    return this.deleteByUrl(url, "products-assembled");
  }

  private async deleteByUrl(url?: string | null, expectedFolder?: string) {
    if (!url || !expectedFolder) return;
    let pathname = url;
    try {
      if (/^https?:\/\//i.test(url)) pathname = new URL(url).pathname;
      pathname = decodeURIComponent(pathname.split("?")[0]);
    } catch {
      return;
    }
    const prefix = `/uploads/${expectedFolder}/`;
    if (!pathname.startsWith(prefix)) return;
    const filename = pathname.slice(prefix.length);
    if (!/^[a-f0-9-]+\.(?:png|jpe?g|webp|mp4|webm|mov|avi)$/i.test(filename)) return;
    try {
      await this.getS3Client().send(new DeleteObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: `${expectedFolder}/${filename}`,
      }));
    } catch (error: any) {
      console.error("[PRODUCT S3] Gagal menghapus objek lama:", error?.message);
    }
  }
}

