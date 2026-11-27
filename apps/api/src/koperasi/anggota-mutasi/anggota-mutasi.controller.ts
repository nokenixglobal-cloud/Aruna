//==================================================================
// apps\api\src\koperasi\anggota-mutasi\anggota-mutasi.controller.ts
//==================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  Delete, 
} from "@nestjs/common";
import { Request } from "express";

import { AnggotaMutasiService } from "./anggota-mutasi.service";
import { CreateAnggotaMutasiDto } from "./dto/create-anggota-mutasi.dto";


@Controller("koperasi/anggota-mutasi")
export class AnggotaMutasiController {
  constructor(
    private readonly service: AnggotaMutasiService
  ) {}

  /* ================= CREATE DRAFT ================= */
  @Post("draft")
  async createDraft(
    @Body() dto: CreateAnggotaMutasiDto,
    @Req() req: Request & {
      user: { id: string; company_id: string };
    }
  ) {
    return this.service.create(dto, req.user.id, req.user.company_id);
  }

  @Post(":id/submit")
  async submit(
    @Param("id") id: string,
    @Req() req: Request & { user: { id: string; company_id: string } },
  ) {
    return this.service.submit(id, req.user.company_id, req.user.id);
  }

  @Delete(':id')
  async deleteDraft(
    @Param('id') id: string,
    @Req() req: Request & { user: { company_id: string } },
  ) {
    return this.service.deleteDraft(id, req.user.company_id);
  }

  /* ================= LIST MUTASI ================= */
  @Get()
  async findAll(
    @Req() req: Request & {
      user: { company_id: string };
    }
  ) {
    return this.service.findAll(req.user.company_id);
  }

  /* ================= CHECK DRAFT ================= */
  @Get("check-draft/:anggotaId")
  async checkDraft(
    @Param("anggotaId") anggotaId: string,
    @Req() req: Request & { user: { company_id: string } },
  ) {
    return this.service.checkDraft(anggotaId, req.user.company_id);
  }

  /* ================= RIWAYAT PER ANGGOTA ================= */
  @Get("anggota/:anggotaId")
  async findByAnggota(
    @Param("anggotaId") anggotaId: string,
    @Req() req: Request & { user: { company_id: string } },
  ) {
    return this.service.findByAnggota(anggotaId, req.user.company_id);
  }

  /* ================= DETAIL MUTASI ================= */
  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: Request & { user: { company_id: string } },
  ) {
    return this.service.findOne(id, req.user.company_id);
  }

}
