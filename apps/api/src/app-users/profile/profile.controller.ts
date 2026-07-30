//===================================================
// apps\api\src\app-users\profile\profile.controller.ts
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
import { diskStorage } from "multer";
import * as path from "path";
import * as fs from "fs";
import { v4 as uuid } from "uuid";

import { ProfileService } from "./profile.service";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

/**
 * ===================================================
 * KONSTANTA PATH (SATU SUMBER KEBENARAN)
 * ===================================================
 */
const AVATAR_UPLOAD_DIR = path.resolve(
  process.cwd(),
  "uploads",
  "avatars"
);

@UseGuards(AuthGuard("jwt-user"))
@Controller("user")
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  // =================================================
  // GET PROFILE
  // =================================================
  @Get("profile")
  async getProfile(@Req() req: any) {
    const profile = await this.service.getProfile(req.user.id);

    return {
      ...profile,
      role: req.user.role,
      roles: req.user.roles, // ⬅ INI YANG HILANG SELAMA INI
    };
  }


  // =================================================
  // UPDATE PROFILE (TEXT DATA)
  // =================================================
  @Put("profile")
  @UsePipes(
    new ValidationPipe({
      whitelist: false,
      forbidNonWhitelisted: false,
      transform: false,
    })
  )
  updateProfile(@Req() req: any, @Body() body: any) {
    return this.service.updateProfile(req.user.id, body);
  }

  // =================================================
  // UPLOAD AVATAR (REPLACE FILE LAMA)
  // =================================================
  @Post("profile/avatar")
  @UseInterceptors(
    FileInterceptor("avatar", {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          // pastikan folder ada
          if (!fs.existsSync(AVATAR_UPLOAD_DIR)) {
            fs.mkdirSync(AVATAR_UPLOAD_DIR, { recursive: true });
          }
          cb(null, AVATAR_UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          cb(null, `${uuid()}${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
          cb(
            new BadRequestException("File harus berupa gambar"),
            false
          );
        } else {
          cb(null, true);
        }
      },
      limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB
      },
    })
  )
  async uploadAvatar(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file) {
      throw new BadRequestException("File avatar tidak ditemukan");
    }

    // ===============================
    // Ambil profile lama
    // ===============================
    const oldProfile = await this.service.getProfile(req.user.id);

    // ===============================
    // Hapus avatar lama (PASTI KENA)
    // ===============================
    if (oldProfile?.avatar_url) {
      const oldFilePath = path.join(
        AVATAR_UPLOAD_DIR,
        path.basename(oldProfile.avatar_url)
      );

      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch {
          // sengaja diabaikan
        }
      }
    }

    // ===============================
    // Simpan avatar baru
    // ===============================
    const avatarUrl = `/uploads/avatars/${file.filename}`;

    await this.service.updateProfile(req.user.id, {
      avatar_url: avatarUrl,
    });

    return {
      success: true,
      avatar_url: avatarUrl,
    };
  }

  // =================================================
  // UPDATE PREFERENCES
  // =================================================
  @Put("preferences")
  updatePreferences(
    @Req() req: any,
    @Body() dto: UpdatePreferencesDto
  ) {
    return this.service.updatePreferences(req.user.id, dto);
  }

  // =================================================
  // CHANGE PASSWORD
  // =================================================
  @Put("change-password")
  changePassword(
    @Req() req: any,
    @Body() dto: ChangePasswordDto
  ) {
    return this.service.changePassword(req.user.id, dto);
  }
}
