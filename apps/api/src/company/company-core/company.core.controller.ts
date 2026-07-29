//==============================================================
// D:\aruna\apps\api\src\company\core\company.core.controller.ts
//==============================================================

import {
  Controller,
  Get,
  Param,
  Req,
  BadRequestException,
} from "@nestjs/common";
import { CompanyCoreService } from "./company.core.service";
import { Put, Body } from "@nestjs/common";
import { UpdateCompanyDto } from "./dto/update-company.dto";

@Controller("core/company")
export class CompanyCoreController {
  constructor(private readonly service: CompanyCoreService) {}

  // ==========================================================
  // GET MY COMPANIES (UNTUK UI / DROPDOWN / DASHBOARD)
  // ==========================================================
  @Get()
  async getMyCompanies(@Req() req: any) {
    const tenantId = req.user?.tenant_id;

    if (!tenantId) {
      throw new BadRequestException("tenant_id tidak ditemukan");
    }

    return {
      data: await this.service.findByTenant(tenantId),
    };
  }

  // ==========================================================
  // GET COMPANY BY USER (ADMIN / DETAIL USER)
  // ==========================================================
  @Get("by-user/:userId")
  async getByUser(@Param("userId") userId: string) {
    if (!userId) {
      throw new BadRequestException("user_id wajib");
    }

    return {
      data: await this.service.getByUser(userId),
    };
  }

  @Get("tenant-company")
  async getTenantCompanyList() {
    const data = await this.service.getTenantCompanies();
    return { data };
  }

  // ==========================================================
  // GET MY COMPANY
  // ==========================================================

  @Get("me")
  async getMyCompany(@Req() req: any) {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException("user tidak ditemukan");
    }

    return {
      data: await this.service.getByUser(userId),
    };
  }

  // ==========================================================
  // UPDATE COMPANY 
  // ==========================================================

  @Put(":companyId")
  async updateCompany(
    @Param("companyId") companyId: string,
    @Body() dto: UpdateCompanyDto
  ) {
    return {
      data: await this.service.updateCompany(companyId, dto),
    };
  }

  // ==========================================================
  // GET COMPANY BY ID (DETAIL COMPANY + SECTORS + UNITS + SETTINGS)
  // ==========================================================
  @Get(":companyId")
  async getById(@Param("companyId") companyId: string) {
    if (!companyId) throw new BadRequestException("company_id wajib");

    return {
      data: await this.service.getFullCompany(companyId),
    };
  }
}
