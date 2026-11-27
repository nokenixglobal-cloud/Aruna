import { Module } from "@nestjs/common";
import { MarketplaceFeesController } from "./marketplace-fees.controller";
import { MarketplaceFeesService } from "./marketplace-fees.service";

@Module({
  controllers: [MarketplaceFeesController],
  providers: [MarketplaceFeesService],
  exports: [MarketplaceFeesService],
})
export class MarketplaceFeesModule {}
