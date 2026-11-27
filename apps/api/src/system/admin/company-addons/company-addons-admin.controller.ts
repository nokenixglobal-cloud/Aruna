import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { CompanyAddonsAdminService } from "./company-addons-admin.service";
import type { AddonAdminScope } from "./company-addons-admin.service";

@Controller("admin/company-addons")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class CompanyAddonsAdminController {
  constructor(private readonly service: CompanyAddonsAdminService) {}

  @Get()
  async list(@Query() query: { search?: string; status?: string }, @Req() req: { user?: AddonAdminScope }) {
    return { data: await this.service.list(query, req.user) };
  }

  @Get(":id")
  async detail(@Param("id") id: string, @Req() req: { user?: AddonAdminScope }) {
    if (!id || id === "undefined" || id === "null") throw new BadRequestException("ID Add-on Company tidak valid.");
    return { data: await this.service.getOne(id, req.user) };
  }

  @Patch(":id/status")
  async setStatus(@Param("id") id: string, @Body("is_active") isActive: unknown) {
    if (!id || id === "undefined" || id === "null") throw new BadRequestException("ID Add-on Company tidak valid.");
    if (typeof isActive !== "boolean") throw new BadRequestException("Status Add-on tidak valid.");
    return { data: await this.service.setStatus(id, isActive) };
  }

  @Delete(":id")
  async remove(@Param("id") id: string) {
    if (!id || id === "undefined" || id === "null") throw new BadRequestException("ID Add-on Company tidak valid.");
    return { data: await this.service.remove(id) };
  }
}
