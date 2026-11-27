//=======================================================================================
// apps/api/src/company/accounting/tax-types/tax-types.controller.ts
//=======================================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";

import { CompanyGuard } from "../../../system/guards/company.guard";

import { TaxTypesService } from "./tax-types.service";

import { CreateTaxTypeDto } from "./dto/create-tax-type.dto";
import { UpdateTaxTypeDto } from "./dto/update-tax-type.dto";


@UseGuards(
  AuthGuard("jwt-user"),
  CompanyGuard,
)
@Controller("company/accounting/tax-types")
export class TaxTypesController {

  constructor(
    private readonly taxTypesService: TaxTypesService,
  ) {}


  // =====================================================
  // GET ALL
  // =====================================================

  @Get()
  findAll(@Req() req: any) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.taxTypesService.findAll(
      companyId,
    );
  }


  // =====================================================
  // CREATE
  // =====================================================

  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateTaxTypeDto,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.taxTypesService.create(
      companyId,
      dto,
    );
  }


  // =====================================================
  // UPDATE
  // =====================================================

  @Put(":id")
  update(
    @Req() req: any,
    @Param("id") id: string,
    @Body() dto: UpdateTaxTypeDto,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.taxTypesService.update(
      companyId,
      id,
      dto,
    );
  }


  // =====================================================
  // DELETE
  // =====================================================

  @Delete(":id")
  remove(
    @Req() req: any,
    @Param("id") id: string,
  ) {

    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.taxTypesService.remove(
      companyId,
      id,
    );
  }
}