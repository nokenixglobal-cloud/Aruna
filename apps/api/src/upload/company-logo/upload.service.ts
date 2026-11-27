//=======================================================
// apps/api/src/upload/company-logo/upload.service.ts
//=======================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  GetObjectCommandOutput,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import * as path from "path";
import { randomUUID } from "crypto";

@Injectable()
export class UploadService {
  private s3Client: S3Client | null = null;

  // ======================================================
  // COMPANY LOGO
  // uploads/company-logo/company_<companyId>.<ext>
  // ======================================================
  async saveCompanyLogo(
    companyId: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ): Promise<string | null> {
    if (!file) return null;

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `company_${companyId}${ext}`;
    return this.saveImageToS3("company-logo", filename, file, thumbnail);
  }

  async saveAvatar(file: Express.Multer.File): Promise<string> {
    if (!file?.buffer?.length) {
      throw new InternalServerErrorException("File avatar tidak memiliki data.");
    }
    const ext = path.extname(file.originalname).toLowerCase();
    const contentTypes: Record<string, string[]> = {
      ".png": ["image/png"],
      ".jpg": ["image/jpeg", "image/jpg"],
      ".jpeg": ["image/jpeg", "image/jpg"],
      ".webp": ["image/webp"],
      ".gif": ["image/gif"],
    };
    if (!contentTypes[ext]?.includes(file.mimetype)) {
      throw new BadRequestException("Format avatar tidak didukung.");
    }
    const filename = `${randomUUID()}${ext}`;
    await this.getS3Client().send(new PutObjectCommand({
      Bucket: this.getS3Bucket(),
      Key: `avatars/${filename}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      CacheControl: "private, max-age=3600",
    }));
    return `/uploads/avatars/${filename}`;
  }

  async deleteAvatar(value: unknown) {
    const raw = String(value ?? "").trim().split("?", 1)[0];
    const match = raw.match(/^\/uploads\/avatars\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:png|jpe?g|webp|gif))$/i);
    if (!match) return;
    await this.getS3Client().send(new DeleteObjectCommand({
      Bucket: this.getS3Bucket(),
      Key: `avatars/${match[1]}`,
    }));
  }

  private async saveImageToS3(
    folder: string,
    filename: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ) {
    const bucket = this.getS3Bucket();
    const client = this.getS3Client();

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `${folder}/${filename}`,
        Body: await this.getFileBuffer(file),
        ContentType: file.mimetype,
        CacheControl: "private, max-age=3600",
      }),
    );

    if (thumbnail) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: `${folder}/thumb_${filename}`,
          Body: thumbnail,
          ContentType: file.mimetype,
          CacheControl: "private, max-age=3600",
        }),
      );
    }

    return filename;
  }

  async getUploadObject(
    folder: string,
    filename: string,
    range?: string,
  ): Promise<GetObjectCommandOutput | null> {
    const allowedFolders = new Set([
      "company-logo",
      "company-legalitas",
      "cash-account",
      "assets-company",
      "assets-document",
      "assets-foto",
      "assets-serah-terima-document",
      "assets-serah-terima-foto",
      "anggota-documents",
      "products-image",
      "products-video",
      "products-assembled",
      "documents-supplier",
      "sponsor-logo",
      "supporter-logo",
      "logo-unit",
      "unit-logo",
      "unit-banner",
      "foto-user",
      "avatars",
      "tenants-logo",
      "logo-banks",
      "system-accounts",
      "system/branding",
      "event-banner",
      "marketplace-banners",
      "templates",
      "transaction-documents",
    ]);
    const isVerificationFolder = /^verification\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(folder);
    const isRfqFolder = /^rfq\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(folder);
    const isPopulationFolder = /^population\/(?:documents|gallery|images|videos)$/.test(folder);
    const isCompanyDocumentsFolder = /^company-documents\/\d+$/.test(folder);
    if (!allowedFolders.has(folder) && !isVerificationFolder && !isRfqFolder && !isPopulationFolder && !isCompanyDocumentsFolder) return null;

    const safeFilename = path.basename(filename);
    const isSafeImage =
      /^(?:thumb_)?[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeCashAccountImage =
      /^cash-\d+-[a-f0-9-]+\.(?:png|jpe?g|webp|gif)$/i.test(safeFilename);
    const isSafeLegalitasDocument =
      /^legalitas-doc-[a-f0-9-]+-\d+\.(?:pdf|png|jpe?g|webp)$/i.test(
        safeFilename,
      );
    const isSafeAnggotaDocument =
      /^anggota_[a-zA-Z0-9_-]+_[a-f0-9-]+\.(?:pdf|png|jpe?g|webp)$/i.test(
        safeFilename,
      );
    const isSafeProductImage = /^[a-f0-9-]+\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeProductVideo = /^[a-f0-9-]+\.(?:mp4|webm|mov|avi)$/i.test(safeFilename);
    const isSafeAssembledMedia = /^[a-f0-9-]+\.(?:png|jpe?g|webp|mp4|webm|mov|avi)$/i.test(safeFilename);
    const isSafeSupplierDocument =
      /^supplier-doc-[a-zA-Z0-9_-]+-[a-f0-9-]+-\d+\.(?:pdf|doc|docx|xls|xlsx|jpe?g|png)$/i.test(
        safeFilename,
      );
    const isSafeBankLogo = /^bank-[a-f0-9-]+-\d+\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeSystemAccountLogo = /^system-account-[a-f0-9-]+-\d+\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeTenantLogo = /^tenant-[a-f0-9-]+\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeUnitImage = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeVerificationImage = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:png|jpe?g|webp)$/i.test(safeFilename);
    const isSafeAvatar = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:png|jpe?g|webp|gif)$/i.test(safeFilename);
    const isSafeRfqFile = /^(?:[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}|offer-letter-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})\.(?:jpe?g|png|webp|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i.test(safeFilename);
    const isSafePopulationFile = /^population-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.[a-z0-9]{1,10}$/i.test(safeFilename);
    const isSafeCompanyDocument = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:pdf|doc|docx|xls|xlsx|ppt|pptx|jpe?g|png)$/i.test(safeFilename);
    const isSafeTemplate = /^template-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(?:pdf|doc|docx)$/i.test(safeFilename);
    const isSafeTransactionDocument = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.pdf$/i.test(safeFilename);
    const isSafeAssetImage = (prefixes: string[]) =>
      new RegExp(
        `^(?:${prefixes.join("|")})-[a-f0-9-]+-\\d+\\.(?:png|jpe?g|webp)$`,
        "i",
      ).test(safeFilename);
    const isSafeAssetDocument = (prefixes: string[], extensions: string) =>
      new RegExp(
        `^(?:${prefixes.join("|")})-[a-f0-9-]+-\\d+\\.(?:${extensions})$`,
        "i",
      ).test(safeFilename);
    const isSafeAssetObject =
      folder === "assets-company"
        ? isSafeAssetImage(["asset-foto"]) ||
          isSafeAssetDocument(["asset-doc"], "pdf|png|jpe?g|doc|docx|xls|xlsx")
        : folder === "assets-document"
          ? isSafeAssetDocument(["asset-doc"], "pdf|png|jpe?g")
          : folder === "assets-foto"
            ? isSafeAssetImage(["asset"])
            : folder === "assets-serah-terima-document"
              ? isSafeAssetDocument(["asset-bast"], "pdf|png|jpe?g")
              : folder === "assets-serah-terima-foto"
                ? isSafeAssetImage(["asset-pic"])
                : false;
    let isSafeFile = isSafeImage;
    if (folder === "company-legalitas") isSafeFile = isSafeLegalitasDocument;
    else if (folder === "anggota-documents") isSafeFile = isSafeAnggotaDocument;
    else if (folder === "cash-account") isSafeFile = isSafeCashAccountImage;
    else if (folder === "products-image") isSafeFile = isSafeProductImage;
    else if (folder === "products-video") isSafeFile = isSafeProductVideo;
    else if (folder === "products-assembled") isSafeFile = isSafeAssembledMedia;
    else if (folder === "documents-supplier") isSafeFile = isSafeSupplierDocument;
    else if (folder === "logo-banks") isSafeFile = isSafeBankLogo;
    else if (folder === "system-accounts") isSafeFile = isSafeSystemAccountLogo;
    else if (folder === "tenants-logo") isSafeFile = isSafeTenantLogo;
    else if (folder === "unit-logo" || folder === "unit-banner") isSafeFile = isSafeUnitImage;
    else if (folder === "avatars") isSafeFile = isSafeAvatar;
    else if (isVerificationFolder) isSafeFile = isSafeVerificationImage;
    else if (isRfqFolder) isSafeFile = isSafeRfqFile;
    else if (isPopulationFolder) isSafeFile = isSafePopulationFile;
    else if (folder === "company-documents" || /^company-documents\/\d+$/.test(folder)) isSafeFile = isSafeCompanyDocument;
    else if (folder === "templates") isSafeFile = isSafeTemplate;
    else if (folder === "transaction-documents") isSafeFile = isSafeTransactionDocument;
    else if (folder.startsWith("assets-")) isSafeFile = isSafeAssetObject;
    if (safeFilename !== filename || !isSafeFile) {
      return null;
    }

    try {
      return await this.getS3Client().send(
        new GetObjectCommand({
          Bucket: this.getS3Bucket(),
          Key: `${folder}/${safeFilename}`,
          ...(folder === "products-video" && range ? { Range: range } : {}),
        }),
      );
    } catch (error: any) {
      // S3 deliberately returns 403 for a missing key when the caller lacks
      // s3:ListBucket. For a media GET, treat that the same as a missing
      // object so one stale/unreadable logo URL does not become an API 500.
      if (
        error?.name === "NoSuchKey" ||
        error?.$metadata?.httpStatusCode === 404 ||
        error?.name === "AccessDenied" ||
        error?.Code === "AccessDenied"
      ) {
        return null;
      }
      throw error;
    }
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) {
      throw new InternalServerErrorException(
        "AWS_S3_BUCKET wajib diisi saat penyimpanan logo perusahaan menggunakan S3.",
      );
    }
    return bucket;
  }

  private getS3Client() {
    if (this.s3Client) return this.s3Client;

    const region = process.env.AWS_REGION?.trim();
    if (!region) {
      throw new InternalServerErrorException(
        "AWS_REGION wajib diisi saat penyimpanan logo perusahaan menggunakan S3.",
      );
    }

    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private async getFileBuffer(file: Express.Multer.File) {
    if (file.buffer) return file.buffer;
    throw new InternalServerErrorException("File upload tidak memiliki data.");
  }

  // ======================================================
  // SPONSOR LOGO
  // uploads/sponsor-logo/sponsor_<sponsorId>.<ext>
  // ======================================================
  saveSponsorLogo(
    sponsorId: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ) {
    if (!file) return null;

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `sponsor_${sponsorId}${ext}`;
    return this.saveImageToS3("sponsor-logo", filename, file, thumbnail);
  }

  // ======================================================
  // SUPPORTER LOGO
  // uploads/supporter-logo/supporter_<supporterId>.<ext>
  // ======================================================
  saveSupporterLogo(
    supporterId: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ) {
    if (!file) return null;

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `supporter_${supporterId}${ext}`;
    return this.saveImageToS3("supporter-logo", filename, file, thumbnail);
  }

  // ======================================================
  // UNIT LOGO
  // uploads/logo-unit/unit_<userId>_<unitKey>.<ext>
  // ======================================================
  saveUnitLogo(
    userId: string,
    unitKey: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ) {
    if (!file) return null;

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `unit_${userId}_${unitKey}${ext}`;
    return this.saveImageToS3("logo-unit", filename, file, thumbnail);
  }

  // ======================================================
  // USER PHOTO
  // uploads/foto-user/user_<userId>.<ext>
  // ======================================================
  saveUserPhoto(
    userId: string,
    file: Express.Multer.File,
    thumbnail?: Buffer,
  ) {
    if (!file) return null;

    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `user_${userId}${ext}`;
    return this.saveImageToS3("foto-user", filename, file, thumbnail);
  }
}
