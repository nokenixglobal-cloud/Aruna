//======================================================================
// D:\aruna\apps\api\src\assets\company-assets\company-assets.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CompanyAssets } from "./entities/company-assets.entity";
import { CompanyAssetsService } from "./company-assets.service";
import { CompanyAssetsController } from "./company-assets.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyAssets])
  ],
  controllers: [CompanyAssetsController],
  providers: [CompanyAssetsService],
})
export class CompanyAssetsModule {}