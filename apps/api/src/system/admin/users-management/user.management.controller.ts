//===================================================================================
// D:\aruna\apps\api\src\system\admin\users-management\user.management.controller.ts
//===================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Req,
  BadRequestException,
} from "@nestjs/common";

import { UserManagementService } from "./user.management.service";
import { AdminGuard } from "../admin.guard";
import { AuthGuard } from "@nestjs/passport";

@Controller("admin/core")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class UserManagementController {
  constructor(private readonly service: UserManagementService) {}

  // =============================================================
  // DASHBOARD STATS
  // =============================================================
  @Get("stats")
  async getStats() {
    const result = await this.service.getStats();
    return { data: result };
  }

  // =============================================================
  // USER MENUNGGU APPROVAL — FINAL (tanpa filter has_paid)
  // =============================================================
  @Get("users/waiting-approvals")
  async getWaitingApprovals() {
    const list = await this.service.getWaitingApprovals();

    const waiting = list.filter((u: any) =>
      u.status_setup === "waiting_approval"
    );

    return waiting; // frontend memang expect array
  }

  // =============================================================
  // LIST SEMUA USER
  // =============================================================
  @Get("users")
  async getAllUsers() {
    const result = await this.service.getAllUsers();
    return { data: result };
  }

  // =============================================================
  // DETAIL USER (FULL)
  // =============================================================
  @Get("users/:id")
  async getUserDetail(@Param("id") id: string) {
    if (!id || id === "undefined") {
      throw new BadRequestException("Invalid user id");
    }

    const result = await this.service.getFullUserDetail(id);
    return { data: result };
  }

  // =============================================================
  // TRANSAKSI USER
  // =============================================================
  @Get("users/:id/transactions")
  async getUserTransactions(@Param("id") id: string) {
    const result = await this.service.getUserTransactions(id);
    return { data: result };
  }

  // =============================================================
  // COMPANY BY USER
  // =============================================================
  @Get("company/by-user/:id")
  async getCompanyByUser(@Param("id") id: string) {
    const result = await this.service.getCompanyByUser(id);
    return { data: result };
  }

  // =============================================================
  // APPROVE USER (FINAL FIX – UUID ADMIN)
  // =============================================================
  @Post("users/:id/approve")
  async approveUser(@Param("id") id: string, @Req() req: any) {
    const adminId = req.user?.id;

    if (!adminId) {
      throw new BadRequestException("Invalid admin id");
    }

    const result = await this.service.approveUser(id, adminId);
    return { message: "User approved", result };
  }

  // =============================================================
  // REJECT USER
  // =============================================================
  @Post("users/:id/reject")
  async rejectUser(@Param("id") id: string) {
    const result = await this.service.rejectUser(id);
    return { message: "User rejected", result };
  }


  // =============================================================
  // ADMIN MANAGEMENT
  // =============================================================
  @Get("admins")
  async getAdmins() {
    const result = await this.service.getAdmins();
    return { data: result };
  }

  @Post("admins")
  async addAdmin(@Body() body: any, @Req() req: any) {
    const result = await this.service.addAdmin(body, req.user?.id);
    return { message: "Admin berhasil ditambahkan", result };
  }

  @Delete("admins/:id")
  async deleteAdmin(@Param("id") id: number, @Req() req: any) {
    const result = await this.service.deleteAdmin(id, req.user?.id);
    return { message: "Admin deleted", result };
  }

  @Post("admins/:id/reset-password")
  async resetPassword(@Param("id") id: number, @Req() req: any) {
    const result = await this.service.resetPassword(id, req.user?.id);
    return { message: "Password reset", result };
  }
}
