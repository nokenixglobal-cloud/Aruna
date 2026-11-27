//==========================================================
// apps/api/src/upload/system-company-logo/system-company-logo.service.ts
//==========================================================

import {
  BadRequestException,
  InternalServerErrorException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import * as path from "path";

import sharp from "sharp";

import { SystemCompanyService } from "../../system/system-company/system-company.service";

@Injectable()
export class SystemCompanyLogoService {
  private s3Client: S3Client | null = null;

  // ========================================================
  // CONSTRUCTOR
  // ========================================================

  constructor(
    private readonly systemCompanyService: SystemCompanyService,
  ) {}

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

  // ========================================================
  // UPLOAD SYSTEM COMPANY LOGO
  // ========================================================

  async upload(
    companyId: string,
    file: Express.Multer.File,
  ) {
    if (!file?.buffer) {
      throw new BadRequestException("File upload tidak memiliki data.");
    }

    // ======================================================
    // CEK SYSTEM COMPANY
    // ======================================================

    const company =
      await this.systemCompanyService.getById(
        companyId,
      );

    if (!company) {
      throw new NotFoundException(
        "System company tidak ditemukan",
      );
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `system_company_${companyId}${ext}`;
    const thumbnailFilename = `thumb_${filename}`;
    let thumbnailBuffer: Buffer;

    try {
      thumbnailBuffer = await sharp(file.buffer)
        .resize({ width: 300, withoutEnlargement: true })
        .toBuffer();
    } catch {
      throw new BadRequestException("File bukan gambar valid.");
    }

    const bucket = this.getS3Bucket();
    const client = this.getS3Client();

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `system/branding/${filename}`,
        Body: file.buffer,
        ContentType: file.mimetype,
        CacheControl: "private, max-age=3600",
      }),
    );

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `system/branding/${thumbnailFilename}`,
        Body: thumbnailBuffer,
        ContentType: file.mimetype,
        CacheControl: "private, max-age=3600",
      }),
    );

    // ======================================================
    // PUBLIC URL
    // ======================================================

		const url =
			`/uploads/system/branding/${filename}`;

		const thumbnail =
			`/uploads/system/branding/${thumbnailFilename}`;

    // ======================================================
    // UPDATE DATABASE
    // ======================================================

    await this.systemCompanyService.updateLogo(
      companyId,
      url,
    );

    // ======================================================
    // RESPONSE DATA
    // ======================================================

    return {
      success: true,
      companyId,
      filename,
      url,
      thumbnail,
    };
  }
}
