//=============================================================================
// apps\api\src\system\onboarding\tenant-seller-core\tenant-seller.controller.ts
//=============================================================================

import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { AdminCoreService } from "../../admin/core/admin.core.service";
import { TenantSellerService } from "./tenant-seller.service";

@Controller("admin/tenant-sellers")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class TenantSellerController {
  constructor(
    private readonly service: TenantSellerService,
    private readonly adminCore: AdminCoreService,
  ) {}

  @Get()
  async list(@Query() query: any, @Req() req: any) {
    const data =
      await this.service.getTenantSellers(query, req.user);
    return {data};
  }

  @Get("regions/kabupaten")
  async getKabupatenOptions(@Req() req: any) {
    return { data: await this.service.getTenantSellerKabupatenOptions(req.user) };
  }

  @Get(":id")
  async detail(@Param("id") id: string, @Req() req: any) {
    if (!id || id === "undefined" || id === "null") {
      throw new BadRequestException("Invalid tenant id");
    }
    return { data: await this.service.getTenantSellerById(id, req.user) };
  }

  @Patch(":id/status")
  async setStatus(@Param("id") id: string, @Body("is_active") isActive: unknown) {
    if (!id || id === "undefined" || id === "null") {
      throw new BadRequestException("Invalid tenant id");
    }
    if (typeof isActive !== "boolean") {
      throw new BadRequestException("Status aktif tidak valid");
    }
    return { data: await this.service.setTenantSellerStatus(id, isActive) };
  }

  @Delete(":id")
  async deleteTenantSeller(@Param("id") id: string) {
    if (!id || id === "undefined" || id === "null") {
      throw new BadRequestException("Invalid tenant id");
    }
    return { data: await this.adminCore.deleteTenantSellerManually(id) };
  }
}
