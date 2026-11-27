import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { AdminDashboardService } from "./admin-dashboard.service";

@Controller("admin/dashboard")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class AdminDashboardController {
  constructor(private readonly dashboard: AdminDashboardService) {}

  @Get("overview")
  getOverview(
    @Req() req: any,
    @Query("provinsi_id") provinsiId?: string,
    @Query("kabupaten_id") kabupatenId?: string,
  ) {
    return this.dashboard.getOverview(req.user, {
      provinsi_id: provinsiId,
      kabupaten_id: kabupatenId,
    });
  }
}
