//============================================================================================
// apps/api/src/company/accounting/accounting-setting/controllers/limit-approval.controller.ts
//============================================================================================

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

import { CompanyGuard } from "../../../../system/guards/company.guard";

import { LimitApprovalService } from "../services/limit-approval.service";

import { CreateLimitApprovalDto } from "../dto/create-limit-approval.dto";
import { UpdateLimitApprovalDto } from "../dto/update-limit-approval.dto";

@UseGuards(
  AuthGuard("jwt-user"),
  CompanyGuard,
)
@Controller("company/accounting/limit-approval")
export class LimitApprovalController {
  constructor(
    private readonly service: LimitApprovalService,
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

    return this.service.findAll(
      companyId,
    );
  }

  // =====================================================
  // CREATE
  // =====================================================

  @Post()
  create(
    @Req() req: any,
    @Body()
    dto: CreateLimitApprovalDto,
  ) {
    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.create({
      role_id:
        dto.role_id,

      nominal:
        dto.nominal,

      keterangan:
        dto.keterangan,

      companyId,
    });
  }

  // =====================================================
  // UPDATE
  // =====================================================

  @Put(":id")
  update(
    @Req() req: any,
    @Param("id")
    id: string,
    @Body()
    dto: UpdateLimitApprovalDto,
  ) {
    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.update(
      id,
      {
        ...dto,
        companyId,
      },
    );
  }

  // =====================================================
  // DELETE
  // =====================================================

  @Delete(":id")
  remove(
    @Req() req: any,
    @Param("id")
    id: string,
  ) {
    const companyId =
      req.companyId;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi",
      );
    }

    return this.service.remove(
      id,
      companyId,
    );
  }
}
