//============================================================
// apps\api\src\assets\company-assets\company-assets.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CompanyAssets } from "./entities/company-assets.entity";
import { CompanyAssetsService } from "./company-assets.service";
import { CompanyAssetsController } from "./company-assets.controller";
import { AssetCondition } from "../asset-conditions/entities/asset-condition.entity";
import { AssetLocation } from "../asset-locations/entities/asset-location.entity";
import { AssetConditionHistory } from "../asset-condition-history/entities/asset-condition-history.entity";
import { AssetLocationHistory } from "../asset-location-history/entities/asset-location-history.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyAssets,
      AssetCondition,
      AssetLocation,
      AssetConditionHistory,
      AssetLocationHistory,
    ])
  ],
  controllers: [CompanyAssetsController],
  providers: [CompanyAssetsService],
})
export class CompanyAssetsModule {}
