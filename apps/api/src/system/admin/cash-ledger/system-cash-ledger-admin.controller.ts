import { BadRequestException, Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { SystemCashLedgerAdminService } from "./system-cash-ledger-admin.service";

@Controller("admin/system/cash-ledger")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SystemCashLedgerAdminController {
  constructor(private readonly service: SystemCashLedgerAdminService) {}

  @Get("accounts")
  async listAccounts() {
    return this.service.listAccounts();
  }

  @Get("entries")
  async listEntries(@Query() query: { account_id?: string; direction?: string; search?: string; date_from?: string; date_to?: string; page?: string }) {
    return this.service.listEntries(query);
  }

  @Post("entries/manual")
  async createManualEntry(@Body() body: {
    account_id?: string;
    direction?: string;
    posting_date?: string;
    amount?: number | string;
    source_reference?: string;
    description?: string;
  }, @Req() req: any) {
    return this.service.createManualEntry(body, String(req.user?.id ?? ""));
  }

  @Get("entries/:id")
  async entryDetail(@Param("id") id: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      throw new BadRequestException("ID mutasi kas/bank tidak valid.");
    }
    return { data: await this.service.entryDetail(id) };
  }
}
