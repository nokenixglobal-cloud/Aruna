//================================================================================================
// apps\api\src\company\accounting\accounting-setting\controllers\expense-categories.controller.ts
//================================================================================================

import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../../system/guards/company.guard";

import { ExpenseCategoriesService } from "../services/expense-categories.service";
import { CreateExpenseCategoryDto } from "../dto/create-expense-category.dto";
import { UpdateExpenseCategoryDto } from "../dto/update-expense-category.dto";


/* =====================================================
   CONTROLLER
===================================================== */

@UseGuards(
  AuthGuard("jwt-user"),
  CompanyGuard,
)

@Controller(
  "company/accounting/expense-categories",
)

export class ExpenseCategoriesController {

  constructor(
    private readonly service: ExpenseCategoriesService,
  ) {}


  /* =====================================================
     CREATE
  ===================================================== */

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreateExpenseCategoryDto,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    if (!dto?.name?.trim()) {
      throw new BadRequestException(
        "Nama kategori wajib diisi",
      );
    }

    return this.service.create({
      name:
        dto.name.trim(),

      description:
        dto.description ?? null,

      companyId,
    });
  }


  /* =====================================================
     DEFAULT STATUS
     
     Mengecek apakah masih ada data master
     yang belum digunakan oleh company.
  ===================================================== */

  @Get("default-status")
  async defaultStatus(
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.getDefaultStatus(
      companyId,
    );
  }


  /* =====================================================
     USE DEFAULT
     
     Mengambil data default dari master
     yang belum digunakan company.
  ===================================================== */

  @Post("use-default")
  async useDefault(
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.useDefault(
      companyId,
    );
  }


  /* =====================================================
     FIND ALL
  ===================================================== */

  @Get()
  async findAll(
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.findAll(
      companyId,
    );
  }


  /* =====================================================
     FIND ONE
  ===================================================== */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.findOne(
      id,
      companyId,
    );
  }


  /* =====================================================
     UPDATE / TOGGLE
  ===================================================== */

  @Patch(":id")
  async updateSensitive(
    @Param("id") id: string,
    @Body() dto: UpdateExpenseCategoryDto,
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.updateSensitive(
      id,
      dto,
      {
        company_id:
          companyId,
      },
    );
  }


  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":id")
  async removeSensitive(
    @Param("id") id: string,
    @Req() req: any,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.removeSensitive(
      id,
      {
        company_id:
          companyId,
      },
    );
  }

}