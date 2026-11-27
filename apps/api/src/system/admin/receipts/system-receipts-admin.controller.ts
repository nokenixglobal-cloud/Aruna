import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { SystemReceiptsAdminService } from "./system-receipts-admin.service";

@Controller("admin/system/receipts")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SystemReceiptsAdminController {
  constructor(private readonly service: SystemReceiptsAdminService) {}

  @Get()
  async list(@Query() query: { search?: string; source_type?: string; date_from?: string; date_to?: string; page?: string }, @Req() req: any) {
    return this.service.list(query, req.user);
  }

}
