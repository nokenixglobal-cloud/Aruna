import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request } from "express";

import { AssetPicService } from "./asset-pic.service";
import { CreateAssetPicDto } from "./dto/create-asset-pic.dto";
import { UpdateAssetPicDto } from "./dto/update-asset-pic.dto";

@UseGuards(AuthGuard("jwt-user"))
@Controller("assets/assets-pic")
export class AssetPicController {
  constructor(private readonly service: AssetPicService) {}

  private getCompanyId(req: Request): string {
    const companyId = (req as any).user?.company_id;
    if (!companyId) throw new BadRequestException("Company ID tidak valid");
    return companyId;
  }

  @Post()
  create(@Req() req: Request, @Body() dto: CreateAssetPicDto) {
    return this.service.create(this.getCompanyId(req), dto);
  }

  @Get()
  findAll(@Req() req: Request) {
    return this.service.findAll(this.getCompanyId(req));
  }

  @Get(":id")
  findOne(@Req() req: Request, @Param("id") id: string) {
    return this.service.findOne(this.getCompanyId(req), id);
  }

  @Patch(":id")
  update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() dto: UpdateAssetPicDto,
  ) {
    return this.service.update(this.getCompanyId(req), id, dto);
  }

  // Akhiri penugasan aktif. Riwayat tetap disimpan untuk audit.
  @Delete(":id")
  remove(@Req() req: Request, @Param("id") id: string) {
    return this.service.endAssignment(this.getCompanyId(req), id);
  }
}
