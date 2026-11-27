//==========================================================
// apps/api/src/upload/company-logo/upload.controller.ts
//==========================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Req,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { FileInterceptor } from "@nestjs/platform-express";
import type { DataSource } from "typeorm";
import { UploadService } from "./upload.service";
import { CompanyCoreService } from "../../company/company-core/company.core.service";
import { UnitUsahaInitialService } from "../../system/onboarding/unit-usaha-initial/unit.usaha.initial.service";
import { UserService } from "../../core/users/user.service";
import { AuthGuard } from "@nestjs/passport";

import sharp from "sharp";

const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

const ImageUploadInterceptor = FileInterceptor("file", {
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.includes(file.mimetype)) {
      return cb(
        new BadRequestException("Format harus PNG/JPG/JPEG/WEBP"),
        false,
      );
    }

    cb(null, true);
  },
});

const SponsorLogoUploadInterceptor = FileInterceptor("file", {
  limits: { fileSize: 200 * 1024 }, // 200KB
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.includes(file.mimetype)) {
      return cb(
        new BadRequestException("Format harus PNG/JPG/JPEG/WEBP"),
        false,
      );
    }

    cb(null, true);
  },
});

const SupporterLogoUploadInterceptor = FileInterceptor("file", {
  limits: { fileSize: 200 * 1024 }, // 200KB
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.includes(file.mimetype)) {
      return cb(
        new BadRequestException("Format harus PNG/JPG/JPEG/WEBP"),
        false,
      );
    }

    cb(null, true);
  },
});

@Controller("upload")
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly companyService: CompanyCoreService,
    private readonly unitService: UnitUsahaInitialService,
    private readonly userService: UserService,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  private async assertSponsorUploadAllowed(
    sponsorId: string,
    admin: {
      id?: string;
      isSuperAdmin?: boolean;
      admin_province_id?: string | null;
      province_id?: string | null;
      provinsi_id?: string | null;
      roles?: Array<{
        name?: string | null;
        scope?: string | null;
        level?: string | null;
      } | string>;
    } | undefined,
  ) {
    if (!admin) {
      throw new ForbiddenException("Sesi admin tidak valid.");
    }
    const adminId = admin.id?.trim();
    if (!adminId) {
      throw new ForbiddenException("Sesi admin tidak valid.");
    }

    const isSuperAdmin =
      admin.isSuperAdmin === true ||
      admin.roles?.some((role) =>
        typeof role === "string"
          ? role.trim().toLowerCase() === "super_admin"
          : role.name?.trim().toLowerCase() === "super_admin" &&
            role.scope?.trim().toLowerCase() === "system" &&
            role.level?.trim().toLowerCase() === "super_admin",
      ) === true;

    const sponsors = await this.dataSource.query(
      `SELECT provinsi_id
       FROM system.system_sponsors
       WHERE id = $1::uuid
       LIMIT 1`,
      [sponsorId],
    );
    const sponsor = sponsors[0] as { provinsi_id: string | null } | undefined;

    if (!sponsor) {
      throw new NotFoundException("Sponsor tidak ditemukan.");
    }

    if (isSuperAdmin) return;

    const provinceId = String(
      admin.admin_province_id ?? admin.province_id ?? admin.provinsi_id ?? "",
    ).trim();

    if (!provinceId || sponsor.provinsi_id !== provinceId) {
      throw new ForbiddenException(
        "Anda hanya dapat mengunggah logo sponsor dari provinsi akun Anda.",
      );
    }

    const permissions = await this.dataSource.query(
      `SELECT 1
       FROM core.user_roles ur
       INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
       INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
       INNER JOIN core.role_permissions rp ON rp.role_id = r.id
       INNER JOIN core.permissions p ON p.id = rp.permission_id AND p.is_active = TRUE
       INNER JOIN core.menus m ON m.permission_key = p.feature_key
         AND regexp_replace(m.route, '/+$', '') = $2::text
         AND m.is_active = TRUE AND m.is_visible = TRUE
       INNER JOIN core.menu_system ms ON ms.menu_id = m.id
       WHERE ur.user_id = $1::uuid
         AND LOWER(TRIM(rs.name)) = 'system'
         AND LOWER(TRIM(p.action)) = 'update'
       LIMIT 1`,
      [adminId, "/admin/marketplace/sponsors"],
    );

    if (!permissions.length) {
      throw new ForbiddenException(
        "Role Anda tidak memiliki izin Ubah untuk menu sponsor.",
      );
    }
  }

  private async assertSupporterUploadAllowed(
    supporterId: string,
    admin: {
      id?: string;
      isSuperAdmin?: boolean;
      admin_province_id?: string | null;
      province_id?: string | null;
      provinsi_id?: string | null;
      roles?: Array<{
        name?: string | null;
        scope?: string | null;
        level?: string | null;
      } | string>;
    } | undefined,
  ) {
    if (!admin) {
      throw new ForbiddenException("Sesi admin tidak valid.");
    }

    const adminId = admin.id?.trim();
    if (!adminId) {
      throw new ForbiddenException("Sesi admin tidak valid.");
    }

    const isSuperAdmin =
      admin.isSuperAdmin === true ||
      admin.roles?.some((role) =>
        typeof role === "string"
          ? role.trim().toLowerCase() === "super_admin"
          : role.name?.trim().toLowerCase() === "super_admin" &&
            role.scope?.trim().toLowerCase() === "system" &&
            role.level?.trim().toLowerCase() === "super_admin",
      ) === true;

    const supporters = await this.dataSource.query(
      `SELECT provinsi_id
       FROM system.system_supporters
       WHERE id = $1::uuid
       LIMIT 1`,
      [supporterId],
    );
    const supporter = supporters[0] as { provinsi_id: string | null } | undefined;

    if (!supporter) {
      throw new NotFoundException("Organisasi pendukung tidak ditemukan.");
    }

    if (isSuperAdmin) return;

    const provinceId = String(
      admin.admin_province_id ?? admin.province_id ?? admin.provinsi_id ?? "",
    ).trim();

    if (!provinceId || supporter.provinsi_id !== provinceId) {
      throw new ForbiddenException(
        "Anda hanya dapat mengunggah logo organisasi pendukung dari provinsi akun Anda.",
      );
    }

    const permissions = await this.dataSource.query(
      `SELECT 1
       FROM core.user_roles ur
       INNER JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
       INNER JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
       INNER JOIN core.role_permissions rp ON rp.role_id = r.id
       INNER JOIN core.permissions p ON p.id = rp.permission_id AND p.is_active = TRUE
       INNER JOIN core.menus m ON m.permission_key = p.feature_key
         AND regexp_replace(m.route, '/+$', '') = $2::text
         AND m.is_active = TRUE AND m.is_visible = TRUE
       INNER JOIN core.menu_system ms ON ms.menu_id = m.id
       WHERE ur.user_id = $1::uuid
         AND LOWER(TRIM(rs.name)) = 'system'
         AND LOWER(TRIM(p.action)) = 'update'
       LIMIT 1`,
      [adminId, "/admin/marketplace/supporters"],
    );

    if (!permissions.length) {
      throw new ForbiddenException(
        "Role Anda tidak memiliki izin Ubah untuk menu organisasi pendukung.",
      );
    }
  }

  private async createThumbnailBuffer(file: Express.Multer.File) {
    try {
      return await sharp(file.buffer).resize(300).toBuffer();
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }
  }

  private validateImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("File tidak ditemukan");
    }
  }

  // ================= COMPANY LOGO =================
  @Post("company/:companyId")
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(ImageUploadInterceptor)
  async uploadCompany(
    @UploadedFile() file: Express.Multer.File,
    @Param("companyId") companyId: string,
    @Req() req: any,
  ) {
    this.validateImage(file);

    if (!companyId) {
      throw new BadRequestException("companyId wajib");
    }

    const thumbnail = await this.createThumbnailBuffer(file);
    const filename = await this.uploadService.saveCompanyLogo(
      companyId,
      file,
      thumbnail,
    );

    await this.companyService.updateCompanyLogo(companyId, filename ?? "");

    return {
      success: true,
      companyId,
      filename,
      url: `/uploads/company-logo/${filename}`,
      thumbnail: `/uploads/company-logo/thumb_${filename}`,
    };
  }

  // ================= SPONSOR LOGO =================
  @Post("sponsor/:sponsorId")
  @UseGuards(AuthGuard("jwt-admin"))
  @UseInterceptors(SponsorLogoUploadInterceptor)
  async uploadSponsor(
    @UploadedFile() file: Express.Multer.File,
    @Param("sponsorId", new ParseUUIDPipe()) sponsorId: string,
    @Req() req: any,
  ) {
    this.validateImage(file);

    if (!sponsorId?.trim()) {
      throw new BadRequestException("sponsorId wajib");
    }

    await this.assertSponsorUploadAllowed(sponsorId, req.user);

    const thumbnail = await this.createThumbnailBuffer(file);
    const filename = await this.uploadService.saveSponsorLogo(
      sponsorId,
      file,
      thumbnail,
    );

    return {
      success: true,
      sponsorId,
      filename,
      url: `/uploads/sponsor-logo/${filename}`,
      thumbnail: `/uploads/sponsor-logo/thumb_${filename}`,
    };
  }

  // ================= SUPPORTER LOGO =================
  @Post("supporter/:supporterId")
  @UseGuards(AuthGuard("jwt-admin"))
  @UseInterceptors(SupporterLogoUploadInterceptor)
  async uploadSupporter(
    @UploadedFile() file: Express.Multer.File,
    @Param("supporterId", new ParseUUIDPipe()) supporterId: string,
    @Req() req: any,
  ) {
    this.validateImage(file);

    if (!supporterId?.trim()) {
      throw new BadRequestException("supporterId wajib");
    }

    await this.assertSupporterUploadAllowed(supporterId, req.user);

    const thumbnail = await this.createThumbnailBuffer(file);
    const filename = await this.uploadService.saveSupporterLogo(
      supporterId,
      file,
      thumbnail,
    );

    return {
      success: true,
      supporterId,
      filename,
      url: `/uploads/supporter-logo/${filename}`,
      thumbnail: `/uploads/supporter-logo/thumb_${filename}`,
    };
  }

  // ================= UNIT LOGO =================
  @Post("unit/:unitId")
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(ImageUploadInterceptor)
  async uploadUnit(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
    @Param("unitId") unitId: string,
  ) {
    this.validateImage(file);

    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException("User tidak valid");
    }

    const thumbnail = await this.createThumbnailBuffer(file);
    const filename = await this.uploadService.saveUnitLogo(
      userId,
      unitId,
      file,
      thumbnail,
    );

    await this.unitService.updateLogo(unitId, filename ?? "");

    return {
      success: true,
      unitId,
      filename,
      url: `/uploads/logo-unit/${filename}`,
      thumbnail: `/uploads/logo-unit/thumb_${filename}`,
    };
  }

  // ================= USER PHOTO =================
  @Post("user")
  @UseGuards(AuthGuard("jwt-user"))
  @UseInterceptors(ImageUploadInterceptor)
  async uploadUserPhoto(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    this.validateImage(file);

    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException("User tidak valid");
    }

    const thumbnail = await this.createThumbnailBuffer(file);
    const filename = await this.uploadService.saveUserPhoto(
      userId,
      file,
      thumbnail,
    );

    await this.userService.updateUserPhoto(userId, filename ?? "");

    return {
      success: true,
      filename,
      url: `/uploads/foto-user/${filename}`,
      thumbnail: `/uploads/foto-user/thumb_${filename}`,
    };
  }
}
