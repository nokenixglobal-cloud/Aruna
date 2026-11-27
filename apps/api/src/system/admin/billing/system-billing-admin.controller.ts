import { BadRequestException, Controller, Get, Param, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { SystemBillingAdminService } from "./system-billing-admin.service";

@Controller("admin/system/billing")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SystemBillingAdminController {
  constructor(private readonly service: SystemBillingAdminService) {}

  private assertId(id: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      throw new BadRequestException("ID invoice tidak valid.");
    }
  }

  @Get("invoices")
  async listInvoices(@Query() query: { search?: string; status?: string; source_type?: string }, @Req() req: any) {
    return this.service.listInvoices(query, req.user);
  }

  @Get("invoices/:id")
  async invoiceDetail(@Param("id") id: string, @Req() req: any) {
    this.assertId(id);
    return { data: await this.service.invoiceDetail(id, req.user) };
  }

  @Get("invoices/:id/snapshot")
  async invoiceSnapshot(@Param("id") id: string, @Req() req: any) {
    this.assertId(id);
    return { data: await this.service.invoiceSnapshot(id, req.user) };
  }

  @Get("subscriptions")
  async listSubscriptions(@Query() query: { search?: string; status?: string; entity_type?: string }, @Req() req: any) {
    return this.service.listSubscriptions(query, req.user);
  }
}
