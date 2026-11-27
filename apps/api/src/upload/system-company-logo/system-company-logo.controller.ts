//==========================================================
// apps/api/src/upload/system-company-logo/system-company-logo.controller.ts
//==========================================================

import {
  BadRequestException,
  Controller,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";

import { FileInterceptor } from "@nestjs/platform-express";

import { AuthGuard } from "@nestjs/passport";

import { SystemCompanyLogoService } from "./system-company-logo.service";

// ==========================================================
// IMAGE TYPES
// ==========================================================

const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

// ==========================================================
// IMAGE UPLOAD INTERCEPTOR
// ==========================================================

const ImageUploadInterceptor =
  FileInterceptor(
    "file",
    {
      limits: {
        fileSize:
          5 * 1024 * 1024,
      },

      fileFilter: (
        req,
        file,
        cb,
      ) => {
        if (
          !IMAGE_TYPES.includes(
            file.mimetype,
          )
        ) {
          return cb(
            new BadRequestException(
              "Format harus PNG/JPG/JPEG/WEBP",
            ),
            false,
          );
        }

        cb(
          null,
          true,
        );
      },
    },
  );

// ==========================================================
// CONTROLLER
// ==========================================================

@UseGuards(
  AuthGuard("jwt-admin"),
)
@Controller(
  "upload/system-company-logo",
)
export class SystemCompanyLogoController {
  constructor(
    private readonly systemCompanyLogoService:
      SystemCompanyLogoService,
  ) {}

  // ========================================================
  // UPLOAD SYSTEM COMPANY LOGO
  //
  // POST
  // /upload/system-company-logo/:companyId
  // ========================================================

  @Post(":companyId")
  @UseInterceptors(
    ImageUploadInterceptor,
  )
  async upload(
    @UploadedFile()
    file: Express.Multer.File,

    @Param("companyId")
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "companyId wajib",
      );
    }

    if (!file) {
      throw new BadRequestException(
        "File logo tidak ditemukan",
      );
    }

    return this.systemCompanyLogoService.upload(
      companyId,
      file,
    );
  }
}