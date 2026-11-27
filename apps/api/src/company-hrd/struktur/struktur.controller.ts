//=========================================================
// apps\api\src\company-hrd\struktur\struktur.controller.ts
//=========================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { StrukturService } from "./struktur.service";
import { CreateStrukturDto } from "./dto/create-struktur.dto";

@Controller("company-hrd/struktur-posisi")
@UseGuards(AuthGuard("jwt-user"))
export class StrukturController {
  constructor(private service: StrukturService) {}

  /* ================= UTIL ================= */
  private getCompanyId(req: any): string {
    const companyId = req.user?.company_id;
    if (!companyId) {
      throw new BadRequestException("Company ID tidak valid");
    }
    return companyId;
  }

  private getUser(req: any) {
    if (!req.user) {
      throw new BadRequestException("User tidak valid");
    }
    return req.user;
  }

  /* ================= LIST ================= */
  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(this.getCompanyId(req));
  }

  /* ================= CREATE ================= */
  @Post()
  create(@Req() req: any, @Body() dto: CreateStrukturDto) {
    const user = this.getUser(req);

    return this.service.create(
      this.getCompanyId(req),
      user.id,
      dto,
    );
  }

  @Put(":id")
  update(@Req() req: any, @Param("id") id: string, @Body() dto: CreateStrukturDto) {
    const user = this.getUser(req);
    return this.service.update(this.getCompanyId(req), id, user.id, dto);
  }

  /* ================= DETAIL ================= */
  @Get(":id")
  detail(@Req() req: any, @Param("id") id: string) {
    return this.service.detail(
      this.getCompanyId(req),
      id,
    );
  }

  /* ================= PENEMPATAN ================= */  
  @Get("by-jabatan/:jabatan_id")
  findByJabatan(
    @Req() req: any,
    @Param("jabatan_id") jabatan_id: string,
  ) {
    return this.service.findByJabatan(
      this.getCompanyId(req),
      jabatan_id,
    );
  }

  /* ================= DELETE TANPA PASSWORD ================= */
  @Delete(":id")
  remove(@Req() req: any, @Param("id") id: string) {
    return this.service.remove(
      this.getCompanyId(req),
      id,
    );
  }

  /* ================= DELETE DENGAN PASSWORD ================= */
  @Post(":id/delete")
  removeWithPassword(
    @Req() req: any,
    @Param("id") id: string,
    @Body("password") password: string,
  ) {
    const user = this.getUser(req);

    return this.service.removeWithPassword(
      this.getCompanyId(req),
      id,
      password,
      user,
    );
  }
}
