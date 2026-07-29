//=============================================================================
// D:\aruna\apps\api\src\company\company-legalitas\company-legalitas.controller.ts
//=============================================================================


import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../company.guard";

import { CompanyLegalitasService } from "./company-legalitas.service";
import { CreateCompanyLegalitasDto } from "./dto/create-company-legalitas.dto";
import { UpdateCompanyLegalitasDto } from "./dto/update-company-legalitas.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/legalitas")
export class CompanyLegalitasController {
  constructor(private readonly service: CompanyLegalitasService) {}

  // ================= CREATE =================
  @Post()
  create(@Req() req: any, @Body() dto: CreateCompanyLegalitasDto) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.create(dto, companyId);
  }
  
  // ================= FIND ALL =================
  @Get()
  findAll(@Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findAll(companyId);
  }

  // ================= FIND ONE =================
  @Get(":id")
  findOne(@Param("id") id: string, @Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findOne(id, companyId);
  }

  // ================= UPDATE =================
  @Put(":id")
  update(
    @Param("id") id: string,
    @Req() req: any,
    @Body() dto: UpdateCompanyLegalitasDto,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.update(id, companyId, dto);
  }

  // ================= DELETE =================
  @Delete(":id")
  remove(@Param("id") id: string, @Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.remove(id, companyId);
  }
}