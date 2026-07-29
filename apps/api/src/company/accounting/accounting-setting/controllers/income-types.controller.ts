//===================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\controllers\income-types.controller.ts
//===================================================================================================

import {
  Controller,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../company.guard";

import { IncomeTypesService } from "../services/income-types.service";
import { CreateIncomeTypeDto } from "../dto/create-income-type.dto";
import { UpdateIncomeTypeDto } from "../dto/update-income-type.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/income-types")
export class IncomeTypesController {
  constructor(private readonly service: IncomeTypesService) {}

  // ================= CREATE =================
  @Post()
  async create(@Req() req: any, @Body() dto: CreateIncomeTypeDto) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    if (!dto?.categoryId) {
      throw new BadRequestException("Kategori pemasukan wajib dipilih");
    }

    if (!dto?.name?.trim()) {
      throw new BadRequestException("Nama jenis pemasukan wajib diisi");
    }

    return this.service.create({
      categoryId: dto.categoryId,
      name: dto.name.trim(),
      description: dto.description ?? null,
      companyId,
    });
  }

  // ================= UPDATE / TOGGLE =================
  @Patch(":id")
  async updateSensitive(
    @Param("id") id: string,
    @Body() dto: UpdateIncomeTypeDto,
    @Req() req: any,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.updateSensitive(id, dto, {
      company_id: companyId,
    });
  }

  // ================= DELETE =================
  @Delete(":id")
  async removeSensitive(@Param("id") id: string, @Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.removeSensitive(id, {
      company_id: companyId,
    });
  }
}