//======================================================================
// D:\aruna\apps\api\src\assets\asset_conditions\asset-conditions.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetCondition } from "./entities/asset-condition.entity";
import { AssetConditionsService } from "./asset-conditions.service";
import { AssetConditionsController } from "./asset-conditions.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetCondition])
  ],
  controllers: [AssetConditionsController],
  providers: [AssetConditionsService],
})
export class AssetConditionsModule {}