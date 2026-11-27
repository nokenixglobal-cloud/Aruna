import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MarketplaceHeaderAnnouncementEntity } from "./entities/marketplace-header-announcement.entity";
import { MarketplaceHeaderAnnouncementsController } from "./marketplace-header-announcements.controller";
import { PublicMarketplaceHeaderAnnouncementsController } from "./public-marketplace-header-announcements.controller";
import { MarketplaceHeaderAnnouncementsService } from "./marketplace-header-announcements.service";

@Module({
  imports: [TypeOrmModule.forFeature([MarketplaceHeaderAnnouncementEntity])],
  controllers: [MarketplaceHeaderAnnouncementsController, PublicMarketplaceHeaderAnnouncementsController],
  providers: [MarketplaceHeaderAnnouncementsService],
  exports: [MarketplaceHeaderAnnouncementsService],
})
export class MarketplaceHeaderAnnouncementsModule {}
