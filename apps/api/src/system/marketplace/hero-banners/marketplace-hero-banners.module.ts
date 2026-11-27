import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MarketplaceHeroBannerEntity } from "./entities/marketplace-hero-banner.entity";
import { MarketplaceHeroBannersController } from "./marketplace-hero-banners.controller";
import { PublicMarketplaceHeroBannersController } from "./public-marketplace-hero-banners.controller";
import { MarketplaceHeroBannerUploadController } from "./marketplace-hero-banner-upload.controller";
import { MarketplaceHeroBannersService } from "./marketplace-hero-banners.service";

@Module({
  imports: [TypeOrmModule.forFeature([MarketplaceHeroBannerEntity])],
  controllers: [MarketplaceHeroBannersController, PublicMarketplaceHeroBannersController, MarketplaceHeroBannerUploadController],
  providers: [MarketplaceHeroBannersService],
  exports: [MarketplaceHeroBannersService],
})
export class MarketplaceHeroBannersModule {}
