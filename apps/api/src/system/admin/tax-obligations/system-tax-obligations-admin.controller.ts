import { BadRequestException, Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { SystemTaxObligationsAdminService } from "./system-tax-obligations-admin.service";

@Controller("admin/system/tax-obligations")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SystemTaxObligationsAdminController {
  constructor(private readonly service: SystemTaxObligationsAdminService) {}

  private assertId(id: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      throw new BadRequestException("ID catatan PPN tidak valid.");
    }
  }

  @Get()
  async list(@Query() query: { period?: string; status?: string; search?: string }) {
    return this.service.list(query);
  }

  @Get(":id/invoice")
  async invoice(@Param("id") id: string) {
    this.assertId(id);
    return { data: await this.service.invoice(id) };
  }

  @Get(":id")
  async detail(@Param("id") id: string) {
    this.assertId(id);
    return { data: await this.service.detail(id) };
  }

  @Post(":id/payments")
  async recordPayment(@Param("id") id: string, @Body() dto: any, @Req() req: any) {
    this.assertId(id);
    return { data: await this.service.recordPayment(id, dto, req.user?.id) };
  }
}
