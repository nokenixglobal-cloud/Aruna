//==================================================
// apps\api\src\assets\asset-pic\asset-pic.module.ts
//==================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetPic } from "./entities/asset-pic.entity";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { Manpower } from "../../company-hrd/manpower/entities/manpower.entity";
import { AssetLocation } from "../asset-locations/entities/asset-location.entity";
import { AssetPicService } from "./asset-pic.service";
import { AssetPicController } from "./asset-pic.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AssetPic, CompanyAssets, Manpower, AssetLocation])],
  controllers: [AssetPicController],
  providers: [AssetPicService],
})
export class AssetPicModule {}
