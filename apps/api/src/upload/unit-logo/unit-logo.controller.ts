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
import { diskStorage } from "multer";
import { extname } from "path";
import * as fs from "fs";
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
      storage: diskStorage({
        destination: (req, file, cb) => {
          const type = req.body.type || "logo";

          const folder =
            type === "banner"
              ? "./uploads/unit-banner"
              : "./uploads/unit-logo";

          cb(null, folder);
        },

        filename: (req, file, cb) => {
          const unitUuid = req.body.unit_uuid;
          const type = req.body.type || "logo";

          if (!unitUuid) {
            return cb(new Error("unit_uuid wajib"), "");
          }

          const folder =
            type === "banner"
              ? "unit-banner"
              : "unit-logo";

          const ext = extname(file.originalname);
          const filename = `${unitUuid}${ext}`;
          const fullPath = `./uploads/${folder}/${filename}`;

          [".png", ".jpg", ".jpeg", ".webp"].forEach((e) => {
            const old = `./uploads/${folder}/${unitUuid}${e}`;

            if (fs.existsSync(old) && old !== fullPath) {
              fs.unlinkSync(old);
            }
          });

          cb(null, filename);
        },
      }),

      limits: {
        fileSize: 10 * 1024 * 1024,
      },

      fileFilter: (_, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
          return cb(new Error("Hanya file gambar"), false);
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

    const folder =
      type === "banner"
        ? "unit-banner"
        : "unit-logo";

    await this.companyUnitService.update(unitUuid, {
      [type === "banner" ? "banner" : "unit_logo"]: file.filename,
    });

    return {
      message: "Upload berhasil",
      url: this.service.buildFileUrl(folder, file.filename),
    };
  }
}