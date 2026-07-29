//=====================================================================================
// D:\aruna\apps\api\src\assets\asset-location-history\asset-location-history.module.ts
//=====================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssetLocationHistory } from "./entities/asset-location-history.entity";
import { AssetLocationHistoryService } from "./asset-location-history.service";
import { AssetLocationHistoryController } from "./asset-location-history.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AssetLocationHistory])],
  providers: [AssetLocationHistoryService],
  controllers: [AssetLocationHistoryController],
})
export class AssetLocationHistoryModule {}