//====================================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\controllers\expense-types.controller.ts
//====================================================================================================

import {
  Controller,
  Post,
  Patch,
  Delete,
  Get,
  Param,
  Body,
  Req,
  Query,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../company.guard";

import { ExpenseTypesService } from "../services/expense-types.service";
import { CreateExpenseTypeDto } from "../dto/create-expense-type.dto";
import { UpdateExpenseTypeDto } from "../dto/update-expense-type.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/expense-types")
export class ExpenseTypesController {
  constructor(private readonly service: ExpenseTypesService) {}

  // ================= GET =================
  @Get()
  async findAll(
    @Req() req: any,
    @Query("expense_category_id") categoryId?: string,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.findAll({
      companyId,
      categoryId,
    });
  }

  // ================= CREATE =================
  @Post()
  async create(@Req() req: any, @Body() dto: CreateExpenseTypeDto) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    if (!dto?.categoryId) {
      throw new BadRequestException("Kategori pengeluaran wajib dipilih");
    }

    if (!dto?.name?.trim()) {
      throw new BadRequestException("Nama jenis pengeluaran wajib diisi");
    }

    return this.service.create({
      categoryId: dto.categoryId,
      name: dto.name.trim(),
      description: dto.description ?? null,
      companyId,
    });
  }

  // ================= UPDATE =================
  @Patch(":id")
  async updateSensitive(
    @Param("id") id: string,
    @Body() body: UpdateExpenseTypeDto,
    @Req() req: any,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.updateSensitive(id, body, {
      company_id: companyId,
    });
  }

  // ================= DELETE =================
  @Delete(":id")
  async removeSensitive(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    return this.service.removeSensitive(id, {
      company_id: companyId,
    });
  }
}