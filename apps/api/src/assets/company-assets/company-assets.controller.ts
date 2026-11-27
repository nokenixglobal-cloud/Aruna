//======================================================================
// apps\api\src\assets\company-assets\company-assets.controller.ts
//======================================================================

import {
  Controller,
  Post,
  Patch,
  Get,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { Request } from "express";
import { AuthGuard } from "@nestjs/passport";

import { CompanyAssetsService } from "./company-assets.service";
import { CreateCompanyAssetsDto } from "./dto/create-company-assets.dto";
import { UpdateCompanyAssetsDto } from "./dto/update-company-assets.dto";

@UseGuards(AuthGuard("jwt-user"))
@Controller("assets/company-assets")
export class CompanyAssetsController {

  constructor(
    private readonly service: CompanyAssetsService
  ) {}

  /* =========================================================
     UTIL
  ========================================================= */

  private getCompanyId(req: Request): string {

    const companyId = (req as any).user?.company_id;

    if (!companyId) {
      throw new BadRequestException("Company ID tidak valid");
    }

    return companyId;

  }

  /* =========================================================
     CREATE ASSET
  ========================================================= */

  @Post()
  async create(
    @Body() dto: CreateCompanyAssetsDto,
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);

    const row = await this.service.create(dto, companyId);

    return {
      success: true,
      message: "Asset berhasil dibuat",
      data: row,
    };

  }

  /* =========================================================
     UPDATE / REGISTRASI ASET
  ========================================================= */

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateCompanyAssetsDto,
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);

    const row = await this.service.update(id, dto, companyId, (req as any).user?.id);

    return {
      success: true,
      message: "Data aset berhasil diperbarui",
      data: row,
    };

  }

  /* =========================================================
     LIST ASSETS
  ========================================================= */

  @Get()
  async findAll(
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);

    const rows = await this.service.findAll(companyId);

    return {
      success: true,
      total: rows.length,
      data: rows,
    };

  }

   /* =========================================================
    LIST KATEGORI YANG ADA ASETNYA
  ========================================================= */

  @Get("categories")
  async getCategories(
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);

    const rows = await this.service.getUsedCategories(companyId);

    return {
      success: true,
      data: rows,
    };

  }  

  // Keep this route two segments deep so it cannot be consumed by @Get(":id").
  @Get("history/location")
  async findLocationHistory(@Req() req: Request) {
    const rows = await this.service.findLocationHistory(this.getCompanyId(req));
    return { success: true, total: rows.length, data: rows };
  }
   
  /* =========================================================
     DETAIL ASSET
  ========================================================= */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);
    const row = await this.service.findOne(id, companyId);

    return {
      success: true,
      data: row,
    };

  }


  /* =========================================================
     DELETE ASSET
  ========================================================= */

  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @Req() req: Request
  ) {

    const companyId = this.getCompanyId(req);
    await this.service.remove(id, companyId);

    return {
      success: true,
      message: "Asset berhasil dihapus",
    };

  }

}
