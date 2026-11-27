//==============================================================
// apps\api\src\assets\asset-disposals\asset-disposals.module.ts
//==============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssetDisposals } from "./entities/asset-disposals.entity";
import { CompanyAssets } from "../company-assets/entities/company-assets.entity";
import { AssetDisposalsService } from "./asset-disposals.service";
import { AssetDisposalsController } from "./asset-disposals.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AssetDisposals, CompanyAssets])],
  providers: [AssetDisposalsService],
  controllers: [AssetDisposalsController],
})
export class AssetDisposalsModule {}
