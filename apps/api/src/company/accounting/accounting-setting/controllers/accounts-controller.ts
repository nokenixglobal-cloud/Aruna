//===============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\controllers\accounts-controller.ts
//===============================================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../company.guard";

import { AccountsService } from "../services/accounts.service";
import { CreateAccountDto } from "../dto/create-account.dto";
import { UpdateAccountDto } from "../dto/update-account.dto";

@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
@Controller("company/accounting/accounts")
export class AccountsController {
  constructor(private readonly service: AccountsService) {}

  // ================= CREATE =================
  @Post()
  create(@Req() req: any, @Body() dto: CreateAccountDto) {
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

  // ================= TOGGLE ACTIVE =================
  @Post(":id/toggle")
  toggleActive(
    @Param("id") id: string,
    @Req() req: any,
    @Body("isActive") isActive: boolean,
    @Body("password") password: string,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    if (!password) {
      throw new BadRequestException("Password wajib diisi");
    }

    return this.service.toggleActive(id, companyId, isActive, password);
  }

  // ================= DELETE =================
  @Post(":id/delete")
  remove(
    @Param("id") id: string,
    @Req() req: any,
    @Body("password") password: string,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException("Company tidak terdeteksi");
    }

    if (!password) {
      throw new BadRequestException("Password wajib diisi");
    }

    return this.service.remove(id, companyId, password);
  }
}