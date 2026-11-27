import { Controller, Get } from "@nestjs/common";
import { MarketplaceHeroBannersService } from "./marketplace-hero-banners.service";

@Controller("public/system/marketplace/hero-banners")
export class PublicMarketplaceHeroBannersController {
  constructor(private readonly service: MarketplaceHeroBannersService) {}
  @Get() findPublic() { return this.service.findPublic(); }
}
