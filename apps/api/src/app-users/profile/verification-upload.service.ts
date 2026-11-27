import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { extname } from "path";
import { v4 as uuid } from "uuid";

@Injectable()
export class VerificationUploadService {
  private s3Client: S3Client | null = null;

  private getS3Client() {
    if (this.s3Client) return this.s3Client;
    const region = process.env.AWS_REGION?.trim();
    if (!region) throw new InternalServerErrorException("AWS_REGION wajib diisi.");
    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  async upload(userId: string, file: Express.Multer.File): Promise<string> {
    if (!file?.buffer?.length) throw new BadRequestException("File gambar tidak ditemukan.");
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(userId)) {
      throw new BadRequestException("ID pengguna tidak valid.");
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

    const filename = `${uuid()}${extension}`;
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) throw new InternalServerErrorException("AWS_S3_BUCKET wajib diisi.");

    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `verification/${userId}/${filename}`,
        Body: file.buffer,
        ContentType: file.mimetype === "image/jpg" ? "image/jpeg" : file.mimetype,
        CacheControl: "private, max-age=3600",
      }),
    );

    return `/uploads/verification/${userId}/${filename}`;
  }
}
