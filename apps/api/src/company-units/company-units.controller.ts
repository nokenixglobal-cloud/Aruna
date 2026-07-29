//================================================================
// D:\aruna\apps\api\src\company-units\company-units.controller.ts
//================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";

import { CompanyUnitsService } from "./company-units.service";

import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";

@Controller("company-units")
export class CompanyUnitsController {
  constructor(private readonly service: CompanyUnitsService) {}

  // ================= GET ALL =================
  @Get()
  async findAll() {
    const data = await this.service.findAll();

    return { data };
  }

  // ================= GET ONE =================
  @Get(":id")
  async findOne(@Param("id") id: string) {
    const data = await this.service.findOne(id);

    return { data };
  }

  // ================= CREATE =================
  @Post()
  async create(@Body() body: any) {
    const data = await this.service.create(body);

    return {
      message: "Unit usaha berhasil dibuat",
      data,
    };
  }

  // ================= UPLOAD MEDIA =================
  @Post(":id/upload-media")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const folder =
            req.body.type === "banner"
              ? "./uploads/unit-banner"
              : "./uploads/unit-logo";

          cb(null, folder);
        },

        filename: (req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${req.params.id}${ext}`);
        },
      }),
    })
  )
  
  async uploadMedia(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body("type") type: string,
  ) {
    const field =
      type === "banner"
        ? "banner"
        : "unit_logo";

    await this.service.update(id, {
      [field]: file.filename,
    });

    return {
      message: "Upload berhasil",
      filename: file.filename,
    };
  }

  // ================= UPDATE =================
  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() body: any,
  ) {
    const data = await this.service.update(id, body);

    return {
      message: "Unit usaha berhasil diupdate",
      data,
    };
  }

  // ================= DELETE =================
  @Delete(":id")
  async remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}