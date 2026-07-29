//======================================================================
// D:\aruna\apps\api\src\assets\asset-categories\asset-categories.module.ts
//======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AssetCategory } from "./entities/asset-category.entity";
import { AssetCategoriesService } from "./asset-categories.service";
import { AssetCategoriesController } from "./asset-categories.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetCategory])
  ],
  controllers: [AssetCategoriesController],
  providers: [AssetCategoriesService],
})
export class AssetCategoriesModule {}