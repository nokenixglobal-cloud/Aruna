//===============================================================================================
// apps\api\src\company\accounting\accounting-setting\controllers\income-categories.controller.ts
//===============================================================================================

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

import {
  IncomeCategoriesService,
} from "../services/income-categories.service";

import {
  CreateIncomeCategoryDto,
} from "../dto/create-income-category.dto";

import {
  UpdateIncomeCategoryDto,
} from "../dto/update-income-category.dto";


/* =====================================================
   CONTROLLER
===================================================== */

@UseGuards(
  AuthGuard("jwt-user"),
  CompanyGuard,
)

@Controller(
  "company/accounting/income-categories",
)

export class IncomeCategoriesController {

  constructor(
    private readonly service:
      IncomeCategoriesService,
  ) {}


  /* =====================================================
     CREATE
  ===================================================== */

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreateIncomeCategoryDto,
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
        "Nama kategori pemasukan wajib diisi",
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

  @Get("default-status")
  async getDefaultStatus(@Req() req: any) {
    const companyId = req.companyId;
    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }
    return this.service.getDefaultStatus(companyId);
  }

  @Post("use-default")
  async useDefault(@Req() req: any) {
    const companyId = req.companyId;
    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }
    return this.service.useDefault(companyId);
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
    @Body() dto: UpdateIncomeCategoryDto,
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
