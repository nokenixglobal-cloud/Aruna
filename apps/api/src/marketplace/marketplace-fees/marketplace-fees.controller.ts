import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { MarketplaceFeesService, type MarketplaceFeeSettings } from "./marketplace-fees.service";

@Controller("marketplace/admin-fees")
@UseGuards(AuthGuard("jwt-admin"))
export class MarketplaceFeesController {
  constructor(private readonly service: MarketplaceFeesService) {}

  @Get()
  getSettings() {
    return this.service.getSettings();
  }

  @Patch()
  updateSettings(@Body() body: Partial<MarketplaceFeeSettings>) {
    return this.service.updateSettings(body);
  }
}


