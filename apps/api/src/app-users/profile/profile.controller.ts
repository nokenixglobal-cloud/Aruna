//===================================================
// apps/api/src/app-users/profile/profile.controller.ts
//===================================================

import {
  Body,
  Controller,
  Get,
  Put,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
  UploadedFile,
  BadRequestException,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";

import { ProfileService } from "./profile.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { SubmitUserVerificationDto } from "./dto/submit-user-verification.dto";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { VerificationUploadService } from "./verification-upload.service";
import { UploadService } from "../../upload/company-logo/upload.service";

const verificationUploadOptions = () => ({
  storage: memoryStorage(),
  fileFilter: (_req: any, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new BadRequestException("File harus berupa gambar."), false);
      return;
    }
    callback(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

@UseGuards(AuthGuard("jwt-user"))
@Controller("user")
export class ProfileController {
  constructor(
    private readonly service: ProfileService,
    private readonly verificationUploadService: VerificationUploadService,
    private readonly uploadService: UploadService,
  ) {}

  //=================================================
  // GET PROFILE
  //=================================================

  @Get("profile")
  async getProfile(@Req() req: any) {
    const profile = await this.service.getProfile(
      req.user.id,
    );

    return {
      ...profile,
      role: req.user.role,
      roles: req.user.roles,
    };
  }

  //=================================================
  // UPDATE PROFILE
  //=================================================

  @Put("profile")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  updateProfile(
    @Req() req: any,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.service.updateProfile(
      req.user.id,
      dto,
    );
  }

  //=================================================
  // UPLOAD AVATAR
  //=================================================

  @Post("profile/avatar")
  @UseInterceptors(
    FileInterceptor("avatar", {
      storage: memoryStorage(),

      fileFilter: (_req, file, cb) => {
        if (!["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"].includes(file.mimetype)) {
          cb(
            new BadRequestException(
              "File harus berupa gambar",
            ),
            false,
          );
        } else {
          cb(null, true);
        }
      },

      limits: {
        fileSize: 2 * 1024 * 1024,
      },
    }),
  )
  async uploadAvatar(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        "File avatar tidak ditemukan",
      );
    }

    // Ambil data profile lama
    const oldProfile =
      await this.service.getProfile(req.user.id);

    const avatarUrl = await this.uploadService.saveAvatar(file);
    try {
      await this.service.updateProfile(req.user.id, { avatar_url: avatarUrl });
    } catch (error) {
      await this.uploadService.deleteAvatar(avatarUrl).catch(() => undefined);
      throw error;
    }
    if (oldProfile?.avatar_url && oldProfile.avatar_url !== avatarUrl) {
      await this.uploadService.deleteAvatar(oldProfile.avatar_url).catch((error) => {
        console.warn("Gagal menghapus avatar lama dari S3:", error);
      });
    }

    return {
      success: true,
      avatar_url: avatarUrl,
    };
  }

  //=================================================
  // IDENTITY VERIFICATION
  //=================================================

  @Get("verification")
  getLatestVerification(@Req() req: any) {
    return this.service.getLatestVerification(req.user.id);
  }

  @Post("verification/ktp")
  @UseInterceptors(FileInterceptor("ktp", verificationUploadOptions()))
  async uploadVerificationKtp(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.verificationUploadResult(req.user.id, file);
  }

  @Post("verification/selfie")
  @UseInterceptors(FileInterceptor("selfie", verificationUploadOptions()))
  async uploadVerificationSelfie(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.verificationUploadResult(req.user.id, file);
  }

  @Post("verification/submit")
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  submitVerification(
    @Req() req: any,
    @Body() dto: SubmitUserVerificationDto,
  ) {
    return this.service.submitVerification(req.user.id, dto);
  }

  private async verificationUploadResult(userId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("File gambar tidak ditemukan.");
    }
    const url = await this.verificationUploadService.upload(userId, file);
    return { success: true, url };
  }

  //=================================================
  // UPDATE PREFERENCES
  //=================================================

  @Put("preferences")
  updatePreferences(
    @Req() req: any,
    @Body() dto: UpdatePreferencesDto,
  ) {
    return this.service.updatePreferences(
      req.user.id,
      dto,
    );
  }

  //=================================================
  // CHANGE PASSWORD
  //=================================================

  @Put("change-password")
  changePassword(
    @Req() req: any,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.service.changePassword(
      req.user.id,
      dto,
    );
  }
}
