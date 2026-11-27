//=======================================================
// apps\api\src\upload\unit-logo\unit-logo.controller.ts
//=======================================================

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import sharp from "sharp";
import { UnitLogoUploadService } from "./unit-logo.service";
import { CompanyUnitsService } from "../../company-units/company-units.service";

@Controller("upload/unit-media")
export class UnitLogoUploadController {
  constructor(
    private readonly service: UnitLogoUploadService,
    private readonly companyUnitService: CompanyUnitsService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),

      limits: {
        fileSize: 10 * 1024 * 1024,
      },

      fileFilter: (_, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
          return cb(new BadRequestException("Hanya file gambar yang diizinkan"), false);
        }

        cb(null, true);
      },
    })
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body("unit_uuid") unitUuid: string,
    @Body("type") type: string
  ) {
    if (!file) throw new BadRequestException("File tidak ada");
    if (!unitUuid) throw new BadRequestException("unit_uuid wajib");
    if (type && type !== "logo" && type !== "banner") {
      throw new BadRequestException("Tipe upload harus logo atau banner");
    }

    try {
      await sharp(file.buffer).metadata();
    } catch {
      throw new BadRequestException("File bukan gambar valid");
    }

    const folder =
      type === "banner"
        ? "unit-banner"
        : "unit-logo";
    const uploaded = await this.service.upload(file, unitUuid, folder);

    await this.companyUnitService.update(unitUuid, {
      [type === "banner" ? "banner" : "unit_logo"]: uploaded.filename,
    });

    return {
      message: "Upload berhasil",
      url: uploaded.url,
    };
  }
}
