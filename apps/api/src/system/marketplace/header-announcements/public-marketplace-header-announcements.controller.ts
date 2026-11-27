import { Controller, Get } from "@nestjs/common";
import { MarketplaceHeaderAnnouncementsService } from "./marketplace-header-announcements.service";

@Controller("public/system/marketplace/header-announcements")
export class PublicMarketplaceHeaderAnnouncementsController {
  constructor(private readonly service: MarketplaceHeaderAnnouncementsService) {}

  @Get()
  findPublic() { return this.service.findPublic(); }
}
