//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-condition-history\asset-condition-history.module.ts
//=========================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssetConditionHistory } from "./entities/asset-condition-history.entity";
import { AssetConditionHistoryService } from "./asset-condition-history.service";
import { AssetConditionHistoryController } from "./asset-condition-history.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AssetConditionHistory])],
  providers: [AssetConditionHistoryService],
  controllers: [AssetConditionHistoryController],
})
export class AssetConditionHistoryModule {}