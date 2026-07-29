//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\anggota.controller.ts
//==========================================================

import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Query,
  Param,
  ParseUUIDPipe,
  Res,
} from "@nestjs/common";
import { AnggotaService } from "./anggota.service";
import { CreateAnggotaDto } from "./dto/create-anggota.dto";
import { Response } from "express";
import { join } from "path";

@Controller("koperasi/anggota")
export class AnggotaController {
  constructor(private readonly anggotaService: AnggotaService) {}

  // ================= TEMPLATE (WAJIB DI ATAS :id) =================
  @Get("template")
  downloadTemplate(@Res() res: Response) {
    const filePath = join(
      process.cwd(),
      "uploads/templates/template-anggota.xlsx"
    );

    return res.download(filePath, "template-anggota.xlsx");
  }

  // ================= LOOKUP =================

  @Get("lookup/belum-aktif")
  async findBelumAktif(
    @Req() req: any,
    @Query("q") q?: string,
  ) {
    const companyId = req.user.company_id;
    const data = await this.anggotaService.findAllBelumAktif(companyId, q);
    return { items: data };
  }

  @Get("lookup/wajib")
  async findLookupWajib(
    @Req() req: any,
    @Query("q") q?: string,
  ) {
    const companyId = req.user.company_id;
    const data = await this.anggotaService.findAllLookupWajib(companyId, q);
    return { items: data };
  }

  // ================= PREVIEW NOMOR =================

  @Get("next-nomor")
  getNextNomor(@Req() req: any) {
    const companyId = req.user.company_id;
    return this.anggotaService.previewNomor(companyId);
  }

  // ================= LIST =================

  @Get()
  findAll(
    @Req() req: any,
    @Query("q") q?: string,
  ) {
    const companyId = req.user.company_id;
    return this.anggotaService.findAll(companyId, q);
  }

  // ================= CREATE =================

  @Post()
  create(
    @Body() dto: CreateAnggotaDto,
    @Req() req: any,
  ) {
    const companyId = req.user.company_id;
    return this.anggotaService.create(dto, companyId);
  }

  // ================= SINKRONISASI CUSTOMER =================

  @Post("sync-customers")
  async syncCustomers(@Req() req: any) {
    const companyId = req.user?.company_id;
    return this.anggotaService.syncCustomers(companyId);
  }

  // ================= DETAIL (PALING BAWAH) =================

  @Get(":id/summary-shu")
  getSummarySHU(
    @Param("id", new ParseUUIDPipe()) id: string,
  ) {
    return this.anggotaService.getSummarySHU(id);
  }

  @Get(":id")
  findOne(
    @Param("id", new ParseUUIDPipe()) id: string,
  ) {
    return this.anggotaService.findOne(id);
  }
}