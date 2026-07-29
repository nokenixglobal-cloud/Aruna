//==========================================================
// D:\aruna\apps\api\src\modules\upload\upload.controller.ts
//==========================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Req,
  BadRequestException,
  Param,
  UseGuards,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UploadService } from "./upload.service";
import { CompanyCoreService } from "../../company/company-core/company.core.service";
import { UnitUsahaInitialService } from "../../system/unit-usaha-initial/unit.usaha.initial.service";
import { UserService } from "../../system/users/user.service";
import { AuthGuard } from "@nestjs/passport";

import sharp from "sharp";
import * as path from "path";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const ImageUploadInterceptor = FileInterceptor("file", {
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!IMAGE_TYPES.includes(file.mimetype)) {
      return cb(new BadRequestException("Format harus PNG/JPG/JPEG/WEBP"), false);
    }
    cb(null, true);
  },
});

@UseGuards(AuthGuard("jwt-user"))
@Controller("upload")
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly companyService: CompanyCoreService,
    private readonly unitService: UnitUsahaInitialService,
    private readonly userService: UserService
  ) {}

  private async safeThumbnail(src: string, dest: string) {
    try {
      await sharp(src).resize(300).toFile(dest);
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }
  }

  private validateImage(file: Express.Multer.File) {
    if (!file) throw new BadRequestException("File tidak ditemukan");
  }

  // ================= COMPANY LOGO =================
  @Post("company/:companyId")
  @UseInterceptors(ImageUploadInterceptor)
  async uploadCompany(
    @UploadedFile() file: Express.Multer.File,
    @Param("companyId") companyId: string,
    @Req() req: any
  ) {
    this.validateImage(file);

    if (!companyId) throw new BadRequestException("companyId wajib");

    const filename = this.uploadService.saveCompanyLogo(companyId, file);
    await this.companyService.updateCompanyLogo(companyId, filename ?? "");

    const base = path.join("uploads", "company-logo");
    await this.safeThumbnail(
      path.join(base, filename!),
      path.join(base, `thumb_${filename}`)
    );

    return {
      success: true,
      companyId,
      filename,
      url: `/uploads/company-logo/${filename}`,
      thumbnail: `/uploads/company-logo/thumb_${filename}`,
    };
  }

  // ================= UNIT LOGO =================
  @Post("unit/:unitId")
  @UseInterceptors(ImageUploadInterceptor)
  async uploadUnit(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
    @Param("unitId") unitId: string
  ) {
    this.validateImage(file);

    const userId = req.user?.id;
    if (!userId) throw new BadRequestException("User tidak valid");

    const filename = this.uploadService.saveUnitLogo(userId, unitId, file);
    await this.unitService.updateLogo(unitId, filename ?? "");

    const base = path.join("uploads", "logo-unit");
    await this.safeThumbnail(path.join(base, filename!), path.join(base, `thumb_${filename}`));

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
  @UseInterceptors(ImageUploadInterceptor)
  async uploadUserPhoto(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    this.validateImage(file);

    const userId = req.user?.id;
    if (!userId) throw new BadRequestException("User tidak valid");

    const filename = this.uploadService.saveUserPhoto(userId, file);
    await this.userService.updateUserPhoto(userId, filename ?? "");

    const base = path.join("uploads", "foto-user");
    await this.safeThumbnail(path.join(base, filename!), path.join(base, `thumb_${filename}`));

    return {
      success: true,
      filename,
      url: `/uploads/foto-user/${filename}`,
      thumbnail: `/uploads/foto-user/thumb_${filename}`,
    };
  }
}
