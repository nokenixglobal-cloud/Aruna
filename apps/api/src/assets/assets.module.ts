//=====================================
// apps\api\src\assets\assets.module.ts
//=====================================

import { Module } from "@nestjs/common";

/* company assets */
import { CompanyAssetsModule } from "./company-assets/company-assets.module";

/* asset master data */
import { AssetCategoriesModule } from "./asset-categories/asset-categories.module";
import { AssetConditionsModule } from "./asset-conditions/asset-conditions.module";
import { AssetLocationsModule } from "./asset-locations/asset-locations.module";
import { AssetStatusModule } from "./asset-status/asset-status.module";
import { AssetPicModule } from "./asset-pic/asset-pic.module";
import { AssetConditionHistoryModule } from "./asset-condition-history/asset-condition-history.module";
import { AssetLocationHistoryModule } from "./asset-location-history/asset-location-history.module";
import { AssetDisposalsModule } from "./asset-disposals/asset-disposals.module";
import { AssetMaintenanceModule } from "./asset-maintenance/asset-maintenance.module";


@Module({
  imports: [
    CompanyAssetsModule,
    AssetCategoriesModule,
    AssetConditionsModule,
    AssetLocationsModule,
    AssetStatusModule,
    AssetPicModule,
    AssetLocationHistoryModule,
    AssetConditionHistoryModule,
    AssetDisposalsModule,
    AssetMaintenanceModule,
  ],
})
export class AssetsModule {}
