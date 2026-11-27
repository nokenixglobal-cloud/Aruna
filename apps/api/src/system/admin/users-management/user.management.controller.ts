//===================================================================================
// apps\api\src\system\admin\users-management\user.management.controller.ts
//===================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  UseGuards,
  Req,
  BadRequestException,
} from "@nestjs/common";

import { UserManagementService } from "./user.management.service";

import { AdminGuard } from "../../guards/admin.guard";

import { AuthGuard } from "@nestjs/passport";

@Controller("admin/core")
@UseGuards(
  AuthGuard("jwt-admin"),
  AdminGuard,
)
export class UserManagementController {
  constructor(
    private readonly service: UserManagementService,
  ) {}

  // =============================================================
  // DASHBOARD STATS
  // =============================================================

  @Get("stats")
  async getStats() {
    const result =
      await this.service.getStats();

    return {
      data: result,
    };
  }

  // =============================================================
  // USER MENUNGGU APPROVAL
  // =============================================================

  @Get("users/waiting-approvals")
  async getWaitingApprovals() {
    const list =
      await this.service.getWaitingApprovals();

    const waiting =
      list.filter(
        (u: any) =>
          u.status_setup ===
          "waiting_approval",
      );

    return waiting;
  }

  // =============================================================
  // LIST SEMUA USER
  // =============================================================

  @Get("users")
  async getAllUsers(@Req() req: any) {
    const result =
      await this.service.getAllUsers(req.user);

    return {
      data: result,
    };
  }

  @Get("users/regions/kabupaten")
  async getUserKabupatenOptions(@Req() req: any) {
    return { data: await this.service.getUserKabupatenOptions(req.user) };
  }

  @Patch("users/:id/toggle")
  async toggleUserStatus(
    @Param("id") id: string,
    @Body() body: { is_active?: boolean },
  ) {
    if (!id || id === "undefined" || id === "null") {
      throw new BadRequestException("Invalid user id");
    }
    if (typeof body?.is_active !== "boolean") {
      throw new BadRequestException("Status aktif tidak valid");
    }

    const result = await this.service.toggleUserStatus(id, body.is_active);
    return { message: "Status user berhasil diperbarui", data: result };
  }

  // =============================================================
  // DETAIL USER
  // =============================================================

  @Get("users/:id")
  async getUserDetail(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid user id",
      );
    }

    const result =
      await this.service.getFullUserDetail(
        id,
        req.user,
      );

    return {
      data: result,
    };
  }

  // =============================================================
  // TRANSAKSI USER
  // =============================================================

  @Get(
    "users/:id/transactions",
  )
  async getUserTransactions(
    @Param("id") id: string,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid user id",
      );
    }

    const result =
      await this.service.getUserTransactions(
        id,
      );

    return {
      data: result,
    };
  }

  // =============================================================
  // COMPANY BY USER
  // =============================================================

  @Get(
    "company/by-user/:id",
  )
  async getCompanyByUser(
    @Param("id") id: string,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid user id",
      );
    }

    const result =
      await this.service.getCompanyByUser(
        id,
      );

    return {
      data: result,
    };
  }

  // =============================================================
  // APPROVE USER
  // =============================================================

  @Post(
    "users/:id/approve",
  )
  async approveUser(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid user id",
      );
    }

    const adminId =
      req.user?.id;

    if (!adminId) {
      throw new BadRequestException(
        "Invalid admin id",
      );
    }

    const result =
      await this.service.approveUser(
        id,
        adminId,
      );

    return {
      message: "User approved",
      result,
    };
  }

  // =============================================================
  // REJECT USER
  // =============================================================

  @Post(
    "users/:id/reject",
  )
  async rejectUser(
    @Param("id") id: string,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid user id",
      );
    }

    const result =
      await this.service.rejectUser(
        id,
      );

    return {
      message: "User rejected",
      result,
    };
  }

  // =============================================================
  // ADMIN MANAGEMENT
  // =============================================================

  // -------------------------------------------------------------
  // LIST SYSTEM ADMIN
  // GET /admin/core/admins
  // -------------------------------------------------------------

  @Get("admins")
  async getAdmins() {
    const result =
      await this.service.getAdmins();

    return {
      data: result,
    };
  }

  // -------------------------------------------------------------
  // ADD SYSTEM ADMIN
  // POST /admin/core/admins
  // -------------------------------------------------------------

  @Post("admins")
  async addAdmin(
    @Body() body: any,
    @Req() req: any,
  ) {
    const adminId =
      req.user?.id;

    const result =
      await this.service.addAdmin(
        body,
        adminId,
      );

    return {
      message:
        "System Admin berhasil ditambahkan",
      result,
    };
  }

  // -------------------------------------------------------------
  // DELETE SYSTEM ADMIN
  // DELETE /admin/core/admins/:id
  //
  // ID = UUID core.users
  // -------------------------------------------------------------

  @Delete(
    "admins/:id",
  )
  async deleteAdmin(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid admin id",
      );
    }

    const result =
      await this.service.deleteAdmin(
        id,
        req.user?.id,
      );

    return {
      message:
        "System Admin berhasil dihapus",
      result,
    };
  }

  // -------------------------------------------------------------
  // RESET PASSWORD SYSTEM ADMIN
  // POST /admin/core/admins/:id/reset-password
  //
  // ID = UUID core.users
  // -------------------------------------------------------------

  @Post(
    "admins/:id/reset-password",
  )
  async resetPassword(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    if (
      !id ||
      id === "undefined" ||
      id === "null"
    ) {
      throw new BadRequestException(
        "Invalid admin id",
      );
    }

    const result =
      await this.service.resetPassword(
        id,
        req.user?.id,
      );

    return {
      message:
        "Password SYSTEM_ADMIN berhasil direset",
      result,
    };
  }
}
