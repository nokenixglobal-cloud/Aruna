// ================================================================
// apps\api\src\system\admin\core\admin.core.controller.ts
// ================================================================

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  Req,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { AdminCoreService } from "./admin.core.service";
import { AdminGuard } from "../../guards/admin.guard";

@Controller("admin")
@UseGuards(
  AuthGuard("jwt-admin"),
  AdminGuard,
)
export class AdminCoreController {
  constructor(
    private readonly service: AdminCoreService,
  ) {}

  // -------------------------------------------------
  // 1. WAITING APPROVALS
  // -------------------------------------------------
  @Get("core/users/waiting-approvals")
  async getWaitingApprovals() {
    return this.service.getWaitingApprovals();
  }

  // ======================================================
  // 2. TENANT COMPANY
  // GET /admin/tenant-company
  // ======================================================
  @Get("tenant-company")
  async getTenantCompanies(@Req() req: any) {
    const data =
      await this.service.getTenantCompanies(req.user);

    return { data };
  }

  @Get("tenant-company/regions/kabupaten")
  async getTenantCompanyKabupatenOptions(@Req() req: any) {
    const data = await this.service.getTenantCompanyKabupatenOptions(req.user);
    return { data };
  }

  @Get("tenant-company/:id")
  async getTenantCompanyDetail(@Param("id") id: string, @Req() req: any) {
    const data = await this.service.getTenantCompanyDetail(id, req.user);
    return { data };
  }

  @Patch("tenant-company/:id/status")
  async setTenantCompanyStatus(
    @Param("id") id: string,
    @Body("is_active") isActive: unknown,
  ) {
    if (typeof isActive !== "boolean") {
      throw new BadRequestException("Status aktif tidak valid.");
    }
    const data = await this.service.setTenantCompanyStatus(id, isActive);
    return { data };
  }

  @Delete("tenant-company/:id")
  async deleteTenantCompany(@Param("id") id: string) {
    const data = await this.service.deleteTenantCompany(id);
    return { data };
  }

  // -------------------------------------------------
  // 3. LIST UNIT USAHA
  // -------------------------------------------------
  @Get("unit-usaha")
  async getUnits(@Req() req: any) {
    const units =
      await this.service.getUnits(req.user);

    return { data: units };
  }

  @Get("unit-usaha/regions/kabupaten")
  async getUnitKabupatenOptions(@Req() req: any) {
    return { data: await this.service.getUnitKabupatenOptions(req.user) };
  }

  // -------------------------------------------------
  // 4. DETAIL UNIT USAHA
  // -------------------------------------------------
  @Get("unit-usaha/:id")
  async getUnitDetail(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    return this.service.getUnitDetail(id, req.user);
  }

  @Patch("unit-usaha/:id/status")
  async setCompanyUnitStatus(
    @Param("id") id: string,
    @Body("is_active") isActive: unknown,
  ) {
    if (typeof isActive !== "boolean") {
      throw new BadRequestException("Status aktif unit usaha tidak valid.");
    }
    return { data: await this.service.setCompanyUnitStatus(id, isActive) };
  }

  @Delete("unit-usaha/:id")
  async deleteInactiveCompanyUnit(@Param("id") id: string) {
    return { data: await this.service.deleteInactiveCompanyUnit(id) };
  }

  // -------------------------------------------------
  // 5. LIST USERS
  // -------------------------------------------------
  @Get("users")
  async getUsers() {
    const data =
      await this.service.getUsers();

    return {
      data: Array.isArray(data)
        ? data
        : [],
    };
  }

  // -------------------------------------------------
  // 6. DETAIL USER FULL
  // -------------------------------------------------
  @Get("users/:id/full")
  async getUserDetailFull(
    @Param("id") id: string,
  ) {
    const detail =
      await this.service.getUserDetailFull(id);

    return {
      data: detail ?? null,
    };
  }

  // -------------------------------------------------
  // 7. DETAIL USER
  // -------------------------------------------------
  @Get("users/:id")
  async getUserDetail(
    @Param("id") id: string,
  ) {
    const detail =
      await this.service.getUserDetailFull(id);

    return {
      data: detail ?? null,
    };
  }

  // -------------------------------------------------
  // 8. APPROVE USER
  // -------------------------------------------------
  @Post("users/:id/approve")
  async approveUser(
    @Param("id") id: string,
  ) {
    return this.service.approveUser(id);
  }

  // -------------------------------------------------
  // 9. DELETE USER
  // -------------------------------------------------
  @Delete("users/:id")
  async deleteUser(
    @Param("id") id: string,
  ) {
    return this.service.deleteUser(id);
  }

  // -------------------------------------------------
  // 10. LIST ADMIN
  // -------------------------------------------------
  @Get("admins")
  async getAdmins() {
    return this.service.getAdmins();
  }

  // -------------------------------------------------
  // 11. ADD SYSTEM ADMIN
  // POST /admin/admins/add
  // -------------------------------------------------
  @Post("admins/add")
  async addAdmin(
    @Body() body: any,
    @Req() req: any,
  ) {
    return this.service.addAdmin(body, req.user?.id);
  }

  // -------------------------------------------------
  // 12. RESET SYSTEM ADMIN PASSWORD
  // POST /admin/admins/reset-password/:id
  // -------------------------------------------------
  @Post("admins/reset-password/:id")
  async resetAdminPassword(
    @Param("id") id: string,
  ) {
    return this.service.resetAdminPassword(id);
  }

  // -------------------------------------------------
  // 13. DELETE SYSTEM ADMIN
  // DELETE /admin/admins/:id
  // -------------------------------------------------
  @Delete("admins/:id")
  async deleteAdmin(
    @Param("id") id: string,
  ) {
    return this.service.deleteAdmin(id);
  }
}
