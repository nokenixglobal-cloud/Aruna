// ================================================================
// D:\aruna\apps\api\src\system\admin\core\admin.core.controller.ts
// ================================================================

import { Controller, Get, Post, Body, Param, Delete, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminCoreService } from "./admin.core.service";
import { AdminGuard } from "../admin.guard";

@Controller("admin")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class AdminCoreController {
  constructor(private readonly service: AdminCoreService) {}

  // -------------------------------------------------
  // 1. WAITING APPROVALS  (harus di atas)
  // -------------------------------------------------
  @Get("core/users/waiting-approvals")
  async getWaitingApprovals() {
    return this.service.getWaitingApprovals();
  }
  
  // ======================================================
  // 2. TENANT COMPANY (ADMIN GLOBAL)
  // GET /admin/tenant-company
  // ======================================================
  @Get("tenant-company")
  async getTenantCompanies() {
    const data = await this.service.getTenantCompanies();
    return { data };
  }

  // -------------------------------------------------
  // 3. LIST UNIT USAHA
  // -------------------------------------------------
  @Get("unit-usaha")
  async getUnits() {
    const units = await this.service.getUnits();
    return { data: units };
  }

  // -------------------------------------------------
  // 4. DETAIL UNIT USAHA
  // -------------------------------------------------
  @Get("unit-usaha/:id")
  async getUnitDetail(@Param("id") id: string) {
    return this.service.getUnitDetail(id);
  }

  // -------------------------------------------------
  // 5. LIST USERS
  // -------------------------------------------------
  @Get("users")
  async getUsers() {
    const data = await this.service.getUsers();
    return { data: Array.isArray(data) ? data : [] };
  }

  // -------------------------------------------------
  // 6. DETAIL USER FULL (spesifik dulu)
  // -------------------------------------------------
  @Get("users/:id/full")
  async getUserDetailFull(@Param("id") id: string) {
    const detail = await this.service.getUserDetailFull(id);
    return { data: detail ?? null };
  }

  // -------------------------------------------------
  // 7. DETAIL USER (default FE) → AUTO FULL
  // -------------------------------------------------
  @Get("users/:id")
  async getUserDetail(@Param("id") id: string) {
    const detail = await this.service.getUserDetailFull(id);
    return { data: detail ?? null };
  }

  // -------------------------------------------------
  // 8. APPROVE USER — pakai path biar cocok FE
  // -------------------------------------------------
  @Post("users/:id/approve")
  async approveUser(@Param("id") id: string) {
    return this.service.approveUser(id);
  }

  // -------------------------------------------------
  // 9. DELETE USER
  // -------------------------------------------------
  @Delete("users/:id")
  async deleteUser(@Param("id") id: string) {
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
  // 11. ADD ADMIN
  // -------------------------------------------------
  @Post("admins/add")
  async addAdmin(@Body() body: any) {
    return this.service.addAdmin(body);
  }

  // -------------------------------------------------
  // 12. DELETE ADMIN
  // -------------------------------------------------
  @Delete("admins/:id")
  async deleteAdmin(@Param("id") id: string) {
    return this.service.deleteAdmin(id);
  }
}
