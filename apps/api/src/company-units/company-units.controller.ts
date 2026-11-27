//=======================================================
// apps/api/src/company-units/company-units.controller.ts
//=======================================================

import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseInterceptors,
  UploadedFile,
  Req,
} from "@nestjs/common";

import { CompanyUnitsService } from "./company-units.service";

import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { extname } from "path";
import { randomUUID } from "crypto";
import { S3ObjectStorageService } from "../upload/s3-object-storage.service";

@Controller("company-units")
export class CompanyUnitsController {
  constructor(
    private readonly service: CompanyUnitsService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  private getCompanyId(req: any): string {
    const companyId =
      req.companyId ?? req.user?.company_id;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return companyId;
  }

  // ================= GET ALL =================

  @Get()
  async findAll(@Req() req: any) {
    const data = await this.service.findByCompany(
      this.getCompanyId(req),
    );

    return { data };
  }

  // ================= GET ALL BASIC =================

  @Get("basic")
  async findAllBasic(@Req() req: any) {
    const data = await this.service.findAllBasic(
      this.getCompanyId(req),
    );

    return { data };
  }

  // ================= GET ONE =================

  @Get(":id/reverse-geocode")
  async reverseGeocode(
    @Param("id") id: string,
    @Query("latitude") latitude: string,
    @Query("longitude") longitude: string,
    @Req() req: any,
  ) {
    return this.service.reverseGeocodeUnitAddress(id, this.getCompanyId(req), Number(latitude), Number(longitude));
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
  ) {
    const data = await this.service.findOne(id);

    return { data };
  }

  // ================= CREATE =================

  @Post()
  async create(
    @Body() body: any,
  ) {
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
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadMedia(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body("type") type: string,
  ) {
    if (!file?.buffer?.length) throw new BadRequestException("Pilih gambar terlebih dahulu");
    if (!/^image\/(png|jpeg|webp)$/.test(file.mimetype)) throw new BadRequestException("Format gambar harus PNG, JPG, atau WebP");
    const ext = extname(file.originalname).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".webp"].includes(ext)) throw new BadRequestException("Ekstensi gambar tidak didukung");
    const filename = `${randomUUID()}${ext}`;
    const normalizedType = type === "banner" ? "banner" : "logo";
    const folder = normalizedType === "banner" ? "unit-banner" : "unit-logo";
    await this.s3Storage.put(`${folder}/${filename}`, file.buffer, file.mimetype);

    const field = normalizedType === "banner" ? "banner" : "unit_logo";

    await this.service.update(id, {
      [field]: filename,
    });

    return {
      message: "Upload berhasil",
      filename,
    };
  }

  // ================= UPDATE =================

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() body: any,
  ) {
    const data = await this.service.update(
      id,
      body,
    );

    return {
      message: "Unit usaha berhasil diupdate",
      data,
    };
  }

  // ================= DELETE =================

  @Delete(":id")
  async remove(
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }
}
