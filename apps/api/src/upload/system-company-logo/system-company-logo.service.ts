//==========================================================
// apps/api/src/upload/system-company-logo/system-company-logo.service.ts
//==========================================================

import {
  BadRequestException,
  InternalServerErrorException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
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

  private getManagedLogoKey(logoUrl?: string | null): string | null {
    if (!logoUrl?.trim()) return null;

    try {
      const pathname = new URL(
        logoUrl.trim(),
        "https://nokenix.invalid",
      ).pathname;
      const match = pathname.match(/^\/uploads\/system\/branding\/([^/]+)$/);
      return match ? `system/branding/${match[1]}` : null;
    } catch {
      return null;
    }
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

    const previousLogoKey = this.getManagedLogoKey(company.logo_url);

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `system_company_${companyId}_${randomUUID()}${ext}`;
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

    await this.systemCompanyService.updateLogo(companyId, url);

    // Remove the previous logo and its generated thumbnail after the new
    // logo URL has been saved, so the active identity always points to a
    // successfully uploaded object.
    const newLogoKey = `system/branding/${filename}`;
    if (previousLogoKey && previousLogoKey !== newLogoKey) {
      const previousFilename = previousLogoKey.slice("system/branding/".length);
      try {
        await Promise.all([
          client.send(new DeleteObjectCommand({ Bucket: bucket, Key: previousLogoKey })),
          client.send(new DeleteObjectCommand({
            Bucket: bucket,
            Key: `system/branding/thumb_${previousFilename}`,
          })),
        ]);
      } catch (error) {
        // Logo replacement remains successful even if cleanup needs a
        // permission adjustment; keep the details in the API log.
        console.warn("System logo replaced, but the previous S3 logo could not be deleted.", error);
      }
    }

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
