import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "../../guards/admin.guard";
import { SellerPaymentsAdminService } from "./seller-payments-admin.service";

@Controller("admin/system/seller-payments")
@UseGuards(AuthGuard("jwt-admin"), AdminGuard)
export class SellerPaymentsAdminController {
  constructor(private readonly service: SellerPaymentsAdminService) {}

  @Get()
  list(@Query() query: { search?: string; page?: string }, @Req() req: any) {
    return this.service.listPending(query, req.user);
  }

  @Get("history")
  history(@Query() query: { search?: string; page?: string }, @Req() req: any) {
    return this.service.listHistory(query, req.user);
  }

  @Get(":sellerType/:sellerId/allocations")
  allocations(@Param("sellerType") sellerType: string, @Param("sellerId") sellerId: string, @Query("period_start") periodStart: string, @Req() req: any) {
    return this.service.listSellerAllocations(sellerType, sellerId, periodStart, req.user);
  }

  @Post("settlements")
  settle(@Body() body: Record<string, unknown>, @Req() req: any) {
    return this.service.settle(body, String(req.user?.id ?? ""), req.user);
  }
}
