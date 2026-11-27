//==================================================================
// apps\api\src\assets\asset-disposals\asset-disposals.controller.ts
//==================================================================

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Request } from "express";
import { AssetDisposalsService } from "./asset-disposals.service";
import { CreateAssetDisposalDto } from "./dto/create-asset-disposal.dto";

@UseGuards(AuthGuard("jwt-user"))
@Controller("assets/disposals")
export class AssetDisposalsController {

  constructor(private service: AssetDisposalsService) {}

  private getCompanyId(req: Request) {
    const companyId = (req as any).user?.company_id;
    if (!companyId) throw new BadRequestException("Company ID tidak valid");
    return companyId as string;
  }

  @Get()
  async findAll(@Req() req: Request) {
    const rows = await this.service.findAll(this.getCompanyId(req));
    return { success: true, total: rows.length, data: rows };
  }

  @Post()
  async create(@Body() dto: CreateAssetDisposalDto, @Req() req: Request) {
    const row = await this.service.create(dto, this.getCompanyId(req), (req as any).user?.id);
    return { success: true, message: "Pengajuan disposal berhasil dibuat", data: row };
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return { success: true, data: await this.service.findOne(id, this.getCompanyId(req)) };
  }

  @Patch(":id/approve")
  async approve(@Param("id") id: string, @Req() req: Request) {
    const row = await this.service.approve(id, this.getCompanyId(req), (req as any).user?.id);
    return { success: true, message: "Pengajuan disposal disetujui", data: row };
  }

  @Patch(":id/execute")
  async execute(@Param("id") id: string, @Req() req: Request) {
    const row = await this.service.execute(id, this.getCompanyId(req));
    return { success: true, message: "Disposal berhasil dieksekusi", data: row };
  }
}
