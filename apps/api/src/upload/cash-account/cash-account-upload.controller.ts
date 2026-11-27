//======================================================
// apps/api/src/upload/cash-account/cash-account-upload.controller.ts
//======================================================

import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";

import {
  FileInterceptor,
} from "@nestjs/platform-express";
import { memoryStorage } from "multer";

import {
  CashAccountUploadService,
} from "./cash-account-upload.service";

@Controller("upload")
export class CashAccountUploadController {

  constructor(
    private readonly uploadService:
      CashAccountUploadService,
  ) {}

  @Post("cash")
  @UseInterceptors(
    FileInterceptor(
      "file",
      {
        storage: memoryStorage(),

        limits: {
          fileSize: 200 * 1024,
        },

        fileFilter: (
          _req,
          file,
          callback,
        ) => {

          if (!/^image\/(?:jpeg|png|webp|gif)$/.test(file.mimetype)) {
            return callback(
              new BadRequestException(
                "File harus berupa gambar JPG, PNG, WebP, atau GIF.",
              ),
              false,
            );
          }

          callback(
            null,
            true,
          );
        },
      },
    ),
  )
  async uploadCashAccountLogo(
    @UploadedFile()
    file: Express.Multer.File,
  ) {

    if (!file) {
      throw new BadRequestException(
        "File logo wajib diupload.",
      );
    }

    return this.uploadService.createResponse(
      file,
    );
  }
}
